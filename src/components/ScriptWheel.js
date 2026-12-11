import { useEffect, useRef, useState } from "react";
import { Animated, Platform, StyleSheet, View } from "react-native";
import { LocateFixed, Play } from "lucide-react-native";
import { C } from "../theme";
import { CloseBtn, Press, T } from "./ui";
import { fmtTime } from "../lib/store";
import { t } from "../lib/i18n";

const native = Platform.OS !== "web";
const SPAN = 2; // rows above / below the centre over which a line shrinks and fades out

/**
 * Full-screen script panel: a picker-style wheel of subtitle lines. The centre row is the big, bright one; rows
 * shrink and fade the farther they sit from it. Scrolling only browses — it never picks a line. The playing line is
 * marked like the portrait list (▶ + a tinted band), and only a tap on a row jumps there and makes it the playing one.
 * Once the learner scrolls, the wheel stops following the video for good — only the "Câu đang phát" button (or a
 * tap on a row) makes it follow again.
 */
export default function ScriptWheel({ lines, cur, showVi, onSeek, onClose, width, height }) {
  const ROW = showVi ? 84 : 62;
  const HEAD = 44;
  const wheelH = Math.max(ROW, height - HEAD);
  const pad = (wheelH - ROW) / 2;
  const playingRow = Math.max(cur, 0);

  const listRef = useRef(null);
  // initial position only: on Android a contentOffset that changes with every new line resets the scroll (the wheel
  // jumped back to the playing line mid-browse)
  const [startY] = useState(playingRow * ROW);
  const placed = useRef(false);
  const y = useRef(new Animated.Value(playingRow * ROW)).current;
  const follow = useRef(true); // the wheel keeps the playing line in the centre until the learner scrolls
  const [following, setFollowing] = useState(true);
  const touching = useRef(false); // a finger is on the wheel: any scroll now is the learner's, not ours
  const snap = useRef(null);
  const setFollow = (v) => {
    follow.current = v;
    setFollowing(v);
  };

  const scrollTo = (i, animated = true) => listRef.current?.scrollTo({ y: Math.max(0, i) * ROW, animated });
  useEffect(() => {
    if (follow.current) scrollTo(cur);
  }, [cur, ROW]);
  useEffect(() => () => clearTimeout(snap.current), []);

  const backToPlaying = () => {
    setFollow(true);
    scrollTo(cur);
  };
  const browse = () => follow.current && setFollow(false);
  const onScroll = (e) => {
    // a scroll under the learner's finger (or wheel) means they're browsing: stop following until they ask
    if (touching.current) browse();
    // web ignores snapToInterval for wheel/trackpad/touch scrolls: once the scrolling stops, ease onto the nearest row
    if (!native && !follow.current) {
      const i = Math.min(lines.length - 1, Math.max(0, Math.round(e.nativeEvent.contentOffset.y / ROW)));
      clearTimeout(snap.current);
      snap.current = setTimeout(() => !touching.current && !follow.current && scrollTo(i), 160);
    }
  };
  const pick = (i) => {
    setFollow(true);
    scrollTo(i);
    onSeek(i);
  };

  return (
    <View style={[s.panel, { width, height }]}>
      <View style={[s.head, { height: HEAD }]}>
        <T f="dispSB" style={s.title}>
          {t("Script").toUpperCase()}
        </T>
        <T f="sansM" style={s.count}>
          {playingRow + 1}/{lines.length}
        </T>
        <View style={{ flex: 1 }} />
        <CloseBtn size={30} accessibilityLabel={t("Đóng script")} onPress={onClose} hitSlop={8} style={{ borderWidth: 1.5, borderColor: "rgba(254,242,226,0.55)" }} />
      </View>

      <View style={{ height: wheelH }}>
        <Animated.ScrollView
          ref={listRef}
          accessibilityLabel={t("Script")}
          showsVerticalScrollIndicator={false}
          snapToInterval={ROW}
          decelerationRate="fast"
          contentOffset={{ x: 0, y: startY }}
          contentContainerStyle={{ paddingVertical: pad }}
          // contentOffset isn't honoured everywhere (web): land on the playing line once the rows exist
          onContentSizeChange={() => {
            if (placed.current) return;
            placed.current = true;
            scrollTo(cur, false);
          }}
          scrollEventThrottle={16}
          onScrollBeginDrag={browse}
          onTouchStart={() => (touching.current = true)}
          onTouchEnd={() => (touching.current = false)}
          onTouchCancel={() => (touching.current = false)}
          // web has no drag events: a wheel/trackpad scroll counts as browsing
          onWheel={native ? undefined : browse}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { y } } }], { useNativeDriver: native, listener: onScroll })}
        >
          {lines.map((l, i) => {
            const at = i * ROW;
            const range = [at - SPAN * ROW, at, at + SPAN * ROW];
            const scale = y.interpolate({ inputRange: range, outputRange: [0.7, 1, 0.7], extrapolate: "clamp" });
            const opacity = y.interpolate({ inputRange: range, outputRange: [0.12, 1, 0.12], extrapolate: "clamp" });
            const on = i === cur;
            return (
              <Press key={l.t} noFeedback accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={t("Tua đến {time}", { time: fmtTime(l.t) })} onPress={() => pick(i)} style={{ height: ROW, justifyContent: "center" }}>
                <Animated.View style={[s.row, on && s.rowOn, { opacity, transform: [{ scale }] }]}>
                  <View style={s.arrow}>{on && <Play size={14} color={C.apricot} fill={C.apricot} />}</View>
                  <View style={s.text}>
                    <T f="sansM" style={[s.time, on && { color: C.apricot }]}>
                      {fmtTime(l.t)}
                    </T>
                    <T f="sansSB" numberOfLines={2} style={[s.en, on && { color: C.apricot }]}>
                      {l.en}
                    </T>
                    {showVi && (
                      <T numberOfLines={1} style={[s.vi, on && { color: C.cream }]}>
                        {l.vi}
                      </T>
                    )}
                  </View>
                </Animated.View>
              </Press>
            );
          })}
        </Animated.ScrollView>

        {!following && (
          <View pointerEvents="box-none" style={s.backWrap}>
            <Press accessibilityLabel={t("Về câu đang phát")} onPress={backToPlaying} style={s.back}>
              <LocateFixed size={15} color={C.cream} />
              <T f="sansSB" numberOfLines={1} style={s.backText}>
                {t("Câu đang phát")}
              </T>
            </Press>
          </View>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  panel: { backgroundColor: "rgba(30,15,21,0.86)", borderLeftWidth: 1.5, borderLeftColor: C.plum },
  head: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14 },
  title: { fontSize: 16, color: C.cream, letterSpacing: 1 }, // text uppercased in JS (iOS textTransform + letterSpacing)
  count: { fontSize: 12, color: "rgba(254,242,226,0.55)" },
  iconBtn: { width: 30, height: 30, borderRadius: 7, alignItems: "center", justifyContent: "center" },
  row: { marginHorizontal: 8, flexDirection: "row", alignItems: "center", borderRadius: 10, paddingVertical: 6, paddingRight: 22 },
  // the playing line: the portrait list's peach band, as a warm tint on the dark panel
  rowOn: { backgroundColor: "rgba(253,163,99,0.16)" },
  arrow: { width: 22, alignItems: "center" },
  text: { flex: 1, minWidth: 0, alignItems: "center", gap: 1 },
  time: { fontSize: 11, color: "rgba(254,242,226,0.55)" },
  en: { fontSize: 15, lineHeight: 19, color: C.cream, textAlign: "center" },
  vi: { fontSize: 12, lineHeight: 16, color: "rgba(254,242,226,0.7)", textAlign: "center" },
  backWrap: { position: "absolute", left: 0, right: 0, bottom: 10, alignItems: "center" },
  back: { height: 32, flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 16, backgroundColor: C.terra, paddingHorizontal: 14 },
  backText: { fontSize: 12.5, color: C.cream },
});
