import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Animated, Easing, Image, PanResponder, Pressable, StyleSheet, View } from "react-native";
import { ChevronRight, Clapperboard, Pause, Play, RotateCcw, Snail } from "lucide-react-native";
import { C } from "../theme";
import { Holes, Press, T } from "./ui";
import YTPlayer from "./YTPlayer";
import { getVideo } from "../lib/videos";
import { t } from "../lib/i18n";

const STUCK_MS = 6000;

/** Seconds as m:ss — clips are a few seconds long, so no leading zero on the minutes. */
const fmt = (sec) => {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** Where the line that starts at `start` ends: the next line's start (or 4s later for the last line). */
export const clipEnd = (videoId, start) => {
  const lines = getVideo(videoId)?.lines ?? [];
  const i = lines.findIndex((l) => l.t === start);
  return i >= 0 && lines[i + 1] ? lines[i + 1].t : start + 4;
};

/**
 * One line of a video, cut out on its own: it plays from the line's start to the next line's start and stops there,
 * and its scrubber only covers that piece (shown as 0:00 → its length). Used on the back of a flashcard and on a
 * notebook item's page.
 * - `autoPlay`: play once by itself the first time `active` is true; turning `active` off (flashcard flipped back to its
 *   front) always pauses, so no sound plays behind the card.
 * - tap the picture: play / pause; at the end it shows ↻ and plays the line again from its start.
 * - `onOpenFull(seconds)`: shows the "Video gốc ›" pill in the picture's corner; tapping it pauses the clip and hands
 *   over the point of the full video to open (the line's start plus where the clip is).
 */
const RATES = [1, 0.75, 0.5];

export default function Clip({ videoId, start, thumb, active = true, autoPlay = false, onOpenFull, slow = false, style }) {
  const end = clipEnd(videoId, start);
  const len = Math.max(0.5, end - start);
  const [w, setW] = useState(0);
  const h = Math.round((w * 9) / 16);
  const ref = useRef(null);
  const ready = useRef(false);
  const want = useRef(false);
  const [phase, setPhase] = useState("idle"); // idle (never played) · loading · playing · paused · done
  const [pos, setPos] = useState(0); // seconds into the clip
  const posRef = useRef(0);
  const [ad, setAd] = useState(false);
  // bumping this remounts the YouTube player (see the watchdog below)
  const [gen, setGen] = useState(0);
  // `slow`: a speed button in the control bar (1× → 0.75× → 0.5×) to hear the line slower
  const [rate, setRate] = useState(1);
  const rateRef = useRef(1);
  const cycleRate = () => {
    const r = RATES[(RATES.indexOf(rateRef.current) + 1) % RATES.length];
    rateRef.current = r;
    setRate(r);
    ref.current?.setRate(r);
  };
  const setAt = (x) => {
    posRef.current = x;
    setPos(x);
  };

  const go = () => {
    ref.current?.seekTo(start + posRef.current);
    if (rateRef.current !== 1) ref.current?.setRate(rateRef.current);
    ref.current?.play();
  };
  const play = () => {
    if (posRef.current >= len - 0.15) setAt(0); // finished: play it again from the top
    want.current = true;
    setPhase("loading");
    if (ready.current) go();
  };
  const pause = (next = "paused") => {
    want.current = false;
    ref.current?.pause();
    setPhase(next);
  };
  const toggle = () => (phase === "playing" || phase === "loading" ? pause() : play());

  const played = useRef(false);
  useEffect(() => {
    if (active && autoPlay && !played.current) {
      played.current = true;
      play();
    } else if (!active && phase !== "idle") pause(phase === "done" ? "done" : "paused");
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps

  // follow the player while it plays, and stop at the end of the line
  useEffect(() => {
    if (phase !== "playing") return;
    const id = setInterval(async () => {
      const now = await ref.current?.getCurrentTime();
      if (!(now >= 0)) return;
      if (now >= end - 0.1) {
        setAt(len);
        pause("done");
      } else setAt(Math.max(0, now - start));
    }, 150);
    return () => clearInterval(id);
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // watchdog: the WebView can freeze (e.g. after the app was sent to the background by the microphone permission
  // dialog) and then never answers a play request. If nothing happens for a while and no ad is showing, load a
  // fresh player; it plays as soon as it's ready, since play is still wanted.
  useEffect(() => {
    if (phase !== "loading" || ad) return;
    const id = setTimeout(() => {
      if (!ready.current) return; // still loading the first time (slow network): keep waiting, don't restart it
      ready.current = false;
      setGen((g) => g + 1);
    }, STUCK_MS);
    return () => clearTimeout(id);
  }, [phase, ad, gen]);

  // the scrubber covers only this line
  const seek = (frac) => {
    const x = Math.min(len, Math.max(0, frac * len));
    setAt(x);
    if (phase === "done") setPhase("paused");
    if (ready.current && phase !== "idle") ref.current?.seekTo(start + x);
  };

  if (!videoId) return null;
  const pct = Math.min(100, (pos / len) * 100);
  const busy = phase === "playing" || phase === "loading";
  return (
    <View onLayout={(e) => setW(Math.round(e.nativeEvent.layout.width) - 12)} style={[s.frame, style]}>
      <Holes style={{ left: 8, right: 8, top: 5, height: 6 }} />
      <Holes style={{ left: 8, right: 8, bottom: 5, height: 6 }} />
      <View style={{ width: w, height: h, borderRadius: 3, overflow: "hidden", backgroundColor: "#000" }}>
        {w > 0 && (
          <YTPlayer
            key={gen}
            ref={ref}
            videoId={videoId}
            start={start}
            width={w}
            height={h}
            onReady={() => {
              ready.current = true;
              if (want.current) go();
            }}
            // keep the UI in step with the real player: if it starts when nobody asked (a pause tapped while it was
            // still loading, or the card already flipped away), stop it at once so no sound leaks out
            onPlaying={(on) => {
              if (on) {
                if (want.current) setPhase("playing");
                else ref.current?.pause();
              } else if (want.current) {
                want.current = false;
                setPhase("paused");
              }
            }}
            onAd={setAd}
          />
        )}
        <Pressable
          pointerEvents={ad ? "none" : "auto"}
          accessibilityRole="button"
          accessibilityLabel={busy ? t("Tạm dừng") : phase === "idle" ? t("Xem đoạn này") : t("Xem lại đoạn này")}
          onPress={toggle}
          style={[StyleSheet.absoluteFill, { alignItems: "center", justifyContent: "center" }, (phase === "done" || phase === "paused") && { backgroundColor: "rgba(58,27,40,0.3)" }]}
        >
          {phase === "idle" && <Image source={typeof thumb === "string" ? { uri: thumb } : thumb} style={StyleSheet.absoluteFill} resizeMode="cover" />}
          {phase !== "playing" && !ad && (
            <View style={s.bigBtn}>
              {phase === "loading" ? <ActivityIndicator color={C.cream} /> : phase === "done" ? <RotateCcw size={22} color={C.cream} /> : <Play size={22} color={C.cream} fill={C.cream} />}
            </View>
          )}
        </Pressable>
        {onOpenFull && !ad && (
          <FullPill
            done={phase === "done"}
            onPress={() => {
              if (busy) pause();
              onOpenFull(Math.round((start + (phase === "done" ? 0 : posRef.current)) * 10) / 10);
            }}
          />
        )}
      </View>

      {/* controls; the row swallows taps so a tap here never reaches what the clip sits in (the flip card) */}
      <View onStartShouldSetResponder={() => true} style={s.bar}>
        <Press accessibilityLabel={busy ? t("Tạm dừng") : t("Phát")} onPress={toggle} hitSlop={8} style={s.smallBtn}>
          {busy ? <Pause size={16} color={C.cream} fill={C.cream} /> : phase === "done" ? <RotateCcw size={16} color={C.cream} /> : <Play size={16} color={C.cream} fill={C.cream} />}
        </Press>
        <ClipScrubber pct={pct} onSeek={seek} />
        {slow && (
          <Press accessibilityLabel={t("Tốc độ {r}", { r: `${rate}×` })} onPress={cycleRate} hitSlop={6} style={[s.rate, rate !== 1 && { backgroundColor: C.terra, borderColor: C.terra }]}>
            <Snail size={14} color={C.cream} />
            <T f="dispSB" style={{ fontSize: 13, lineHeight: 16, color: C.cream }}>{`${rate}×`}</T>
          </Press>
        )}
        <T f="disp" style={{ minWidth: 64, textAlign: "right", fontSize: 13.5, color: C.cream }}>
          {`${fmt(pos)} / ${fmt(len)}`}
        </T>
      </View>
    </View>
  );
}

/**
 * "Video gốc ›" pill in the top-right corner of a clip: opens the full video at this line. It pops in (spring) and a
 * light streak sweeps across it once, so the eye catches it; when the clip ends it turns terra and reads
 * "Xem tiếp video gốc ›", with the same pop and sweep.
 */
function FullPill({ done, onPress }) {
  const pop = useRef(new Animated.Value(0)).current;
  const shine = useRef(new Animated.Value(0)).current;
  const [pw, setPw] = useState(120);
  useEffect(() => {
    pop.setValue(0);
    shine.setValue(0);
    Animated.sequence([
      Animated.spring(pop, { toValue: 1, friction: 6, tension: 140, useNativeDriver: true }),
      Animated.timing(shine, { toValue: 1, duration: 650, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    ]).start();
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Animated.View style={[s.pill, done && { backgroundColor: C.terra, borderColor: C.cream }, { opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }]}>
      <Pressable accessibilityRole="link" accessibilityLabel={t("Mở video gốc tại câu này")} onPress={onPress} hitSlop={8} onLayout={(e) => setPw(e.nativeEvent.layout.width)} style={s.pillIn}>
        <Clapperboard size={14} color={C.cream} />
        <T f="sansSB" style={{ fontSize: 12.5, lineHeight: 16, color: C.cream }}>
          {done ? t("Xem tiếp video gốc") : t("Video gốc")}
        </T>
        <ChevronRight size={14} color={C.cream} style={{ marginLeft: -2 }} />
      </Pressable>
      <Animated.View pointerEvents="none" style={[s.shine, { transform: [{ translateX: shine.interpolate({ inputRange: [0, 1], outputRange: [-24, pw + 24] }) }, { rotate: "20deg" }] }]} />
    </Animated.View>
  );
}

function ClipScrubber({ pct, onSeek }) {
  const w = useRef(1);
  const live = useRef(onSeek);
  live.current = onSeek;
  const pan = useMemo(() => {
    const at = (x) => live.current(Math.min(1, Math.max(0, x / w.current)));
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => at(e.nativeEvent.locationX),
      onPanResponderMove: (e) => at(e.nativeEvent.locationX),
    });
  }, []);
  return (
    <View {...pan.panHandlers} accessibilityLabel={t("Tua đoạn này")} onLayout={(e) => (w.current = e.nativeEvent.layout.width || 1)} style={{ flex: 1, height: 28, justifyContent: "center" }}>
      <View pointerEvents="none" style={{ height: 4, borderRadius: 2, backgroundColor: "#896f73" }}>
        <View style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${pct}%`, borderRadius: 2, backgroundColor: C.cream }} />
        <View style={{ position: "absolute", top: -5, marginLeft: -7, left: `${pct}%`, width: 14, height: 14, borderRadius: 7, backgroundColor: C.cream }} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  frame: { alignSelf: "stretch", borderRadius: 6, backgroundColor: C.plum, paddingTop: 15, paddingBottom: 15, paddingHorizontal: 6 },
  bigBtn: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", backgroundColor: C.terra, borderWidth: 2.5, borderColor: C.cream },
  bar: { marginTop: 6, marginBottom: 2, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 4 },
  pill: { position: "absolute", top: 8, right: 8, borderRadius: 14, overflow: "hidden", borderWidth: 1, borderColor: "rgba(254,242,226,0.55)", backgroundColor: "rgba(58,27,40,0.82)" },
  pillIn: { height: 28, flexDirection: "row", alignItems: "center", gap: 5, paddingLeft: 10, paddingRight: 8 },
  shine: { position: "absolute", top: -12, bottom: -12, left: 0, width: 16, backgroundColor: "rgba(254,242,226,0.4)" },
  rate: { height: 24, flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 7, borderRadius: 12, borderWidth: 1, borderColor: "rgba(254,242,226,0.55)" },
  smallBtn: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: C.terra },
});
