import { useEffect, useRef, useState } from "react";
import { Animated, BackHandler, Easing, Image, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Check, Play } from "lucide-react-native";
import { C, IMG, RATIO } from "../theme";
import { Holes, Perf, Ribbon, T, clamp, useReducedMotion, useVW } from "./ui";
import { Spark } from "./icons";
import { useStore } from "../lib/store";
import { t } from "../lib/i18n";

const WEEKDAY = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"]; // by Date.getDay(), translated when rendered
const FRAME_H = 58;
const CONFETTI = [C.terra, C.apricot, C.peach, C.plum, C.terra2, C.apricot];

/** 22 pieces flung out of the stamp: angle, distance, size, spin — fixed so every replay looks the same. */
const PIECES = Array.from({ length: 22 }, (_, i) => {
  const ang = -Math.PI / 2 + ((i / 22) * 2 - 1) * Math.PI * 0.95;
  const dist = 70 + ((i * 37) % 80);
  return { dx: Math.cos(ang) * dist, dy: Math.sin(ang) * dist - 30, round: i % 3 === 0, w: i % 3 === 0 ? 7 : 5, h: i % 3 === 0 ? 7 : 11, spin: (i % 2 ? 1 : -1) * (180 + ((i * 53) % 360)), color: CONFETTI[i % CONFETTI.length] };
});

/**
 * Daily check-in celebration: shown on the first visit of a day (store.streakCelebrate), or when the user taps the
 * streak chip. A film strip of the last 7 days gets today's frame stamped "+1", the counter flips to the new streak,
 * and confetti bursts out of the stamp.
 */
export default function StreakCelebration() {
  const { streakCelebrate: n, closeStreak } = useStore();
  if (!n) return null;
  return <Celebration n={n} onClose={closeStreak} />;
}

function Celebration({ n, onClose }) {
  const insets = useSafeAreaInsets();
  const { width, vw } = useVW();
  const enter = useRef(new Animated.Value(0)).current;
  const mascot = useRef(new Animated.Value(0)).current;
  const strip = useRef(new Animated.Value(0)).current;
  const drop = useRef(new Animated.Value(0)).current;
  const impact = useRef(new Animated.Value(0)).current;
  const burst = useRef(new Animated.Value(0)).current;
  const flip = useRef(new Animated.Value(0)).current;
  const outro = useRef(new Animated.Value(0)).current;
  const still = useReducedMotion(); // "reduce motion": show the end state at once, no confetti

  // Android Back closes it like the button does
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [onClose]);

  useEffect(() => {
    if (still) {
      [enter, mascot, strip, drop, flip, outro].forEach((v) => v.setValue(1));
      impact.setValue(0.75);
      return;
    }
    const T = (v, toValue, duration, easing) => Animated.timing(v, { toValue, duration, easing, useNativeDriver: true });
    const anim = Animated.sequence([
      Animated.parallel([T(enter, 1, 220), Animated.spring(mascot, { toValue: 1, friction: 5, tension: 90, useNativeDriver: true })]),
      T(strip, 1, 260, Easing.out(Easing.cubic)),
      Animated.delay(250),
      // the stamp comes down hard…
      T(drop, 1, 230, Easing.in(Easing.cubic)),
      // …and lands: strip jolts, confetti, counter rolls over, and the text below fades in
      Animated.parallel([
        Animated.sequence([T(impact, 1, 70), T(impact, 0.4, 90), T(impact, 0.75, 80)]),
        T(burst, 1, 1100, Easing.out(Easing.quad)),
        T(flip, 1, 320, Easing.out(Easing.back(1.6))),
        Animated.sequence([Animated.delay(220), T(outro, 1, 300)]),
      ]),
    ]);
    anim.start();
    return () => anim.stop();
  }, [still, enter, mascot, strip, drop, impact, burst, flip, outro]);

  const big = clamp(96, vw(30), 128);
  // The digits use the font's natural line height (no lineHeight): web centres the glyph inside extra leading while
  // Android pushes it to the top, so any forced lineHeight put the number off-centre on one platform or the other.
  // The clip box takes the measured height of one line.
  const [numH, setNumH] = useState(big * 1.48);
  const stripW = width - 48;
  const frameW = (stripW - 16 - 6 * 4) / 7;
  // the stamp may overlap today's frame but must stay inside the strip (8px side padding), or it pokes past the edge
  const stamp = Math.min(72, frameW + 14);
  const ring = stamp - 12;
  const today = new Date().getDay();

  const msg = n === 1 ? t("Chuỗi mới bắt đầu từ hôm nay!") : t("Tuyệt! Bạn đã giữ chuỗi {n} ngày.", { n });

  return (
    // a tap anywhere (outside the button) closes it too: nobody has to sit through the whole animation
    <Animated.View onStartShouldSetResponder={() => true} onResponderRelease={onClose} accessibilityViewIsModal accessibilityRole="alert" accessibilityLabel={t("Chuỗi {n} ngày liên tiếp", { n })} style={[s.root, { opacity: enter, paddingTop: insets.top, paddingBottom: insets.bottom + 20 }]}>
      <Perf />
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 }}>
        <T f="dispSB" style={{ fontSize: 15, letterSpacing: 1.2, color: C.plum2, textTransform: "uppercase" }}>
          {t("Điểm danh hôm nay")}
        </T>

        {/* mascot + sparks */}
        <Animated.View style={{ marginTop: 12, flexDirection: "row", alignItems: "center", gap: 6, opacity: mascot, transform: [{ translateY: mascot.interpolate({ inputRange: [0, 1], outputRange: [-50, 0] }) }, { scale: mascot.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }}>
          <Spark flip />
          <Image source={IMG.mascotCheer} style={{ width: 96, height: 96 / RATIO.mascotCheer }} resizeMode="contain" />
          <Spark />
        </Animated.View>

        {/* counter: last streak rolls up, the new one rolls in when the stamp lands */}
        <View style={{ marginTop: 6, flexDirection: "row", alignItems: "center", gap: 14 }}>
          <View style={{ height: numH, overflow: "hidden", alignItems: "flex-end" }}>
            <Animated.View style={{ transform: [{ translateY: flip.interpolate({ inputRange: [0, 1], outputRange: [0, -numH] }) }] }}>
              <T f="dispB" onLayout={(e) => setNumH(e.nativeEvent.layout.height)} style={{ fontSize: big, color: C.plumMute }}>
                {n - 1}
              </T>
              <T f="dispB" style={{ fontSize: big, color: C.terra }}>
                {n}
              </T>
            </Animated.View>
          </View>
          <T f="dispB" style={{ fontSize: 30, lineHeight: 34, textTransform: "uppercase" }}>
            {t("Ngày\nliên tiếp")}
          </T>
        </View>

        {/* last 7 days as film frames; today gets stamped */}
        <Animated.View
          style={{
            marginTop: 18,
            alignSelf: "stretch",
            opacity: strip,
            transform: [
              { translateY: Animated.add(strip.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }), impact.interpolate({ inputRange: [0, 0.4, 0.75, 1], outputRange: [0, 0, 0, 5] })) },
            ],
          }}
        >
          <View style={{ flexDirection: "row", gap: 4, paddingHorizontal: 8, marginBottom: 6 }}>
            {Array.from({ length: 7 }, (_, i) => {
              const day = (today - 6 + i + 7) % 7;
              return (
                <T key={i} f={i === 6 ? "sansB" : "sansSB"} style={{ width: frameW, textAlign: "center", fontSize: 13, color: i === 6 ? C.terra : C.plumMute }}>
                  {t(WEEKDAY[day])}
                </T>
              );
            })}
          </View>
          <View style={s.strip}>
            <Holes style={{ left: 8, right: 8, top: 4, height: 6 }} />
            <Holes style={{ left: 8, right: 8, bottom: 4, height: 6 }} />
            <View style={{ flexDirection: "row", gap: 4 }}>
              {Array.from({ length: 7 }, (_, i) => {
                const ago = 6 - i;
                const done = ago > 0 && ago < n;
                return (
                  <View key={i} style={[s.frame, { width: frameW, backgroundColor: done ? C.peach2 : C.cream }]}>
                    {done ? (
                      <View style={s.mini}>
                        <Check size={14} color={C.terra} strokeWidth={3} />
                      </View>
                    ) : ago > 0 ? (
                      <View style={s.empty} />
                    ) : (
                      <>
                        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: C.peach2, opacity: impact.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }) }]} />
                        {!still && <Confetti burst={burst} />}
                        <Animated.View
                          style={[
                            s.stamp,
                            {
                              width: stamp,
                              height: stamp,
                              borderRadius: stamp / 2,
                              left: (frameW - stamp) / 2,
                              top: (FRAME_H - stamp) / 2,
                              opacity: drop.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 0.9, 1] }),
                              transform: [{ rotate: "-14deg" }, { scale: Animated.add(drop.interpolate({ inputRange: [0, 1], outputRange: [2.6, 1] }), impact.interpolate({ inputRange: [0, 0.4, 0.75, 1], outputRange: [0, 0, 0, -0.08] })) }],
                            },
                          ]}
                        >
                          <View style={[s.stampRing, { width: ring, height: ring, borderRadius: ring / 2 }]}>
                            <T f="dispB" style={{ fontSize: stamp * 0.33, lineHeight: stamp * 0.42, color: C.terra }}>
                              +1
                            </T>
                            <T f="dispSB" style={{ marginTop: -6, fontSize: 9, lineHeight: 13, letterSpacing: 0.6, color: C.terra, textTransform: "uppercase" }}>
                              {t("Hôm nay")}
                            </T>
                          </View>
                        </Animated.View>
                      </>
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        </Animated.View>

        <Animated.View style={{ marginTop: 22, alignItems: "center", gap: 4, opacity: outro, transform: [{ translateY: outro.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>
          <T f="dispSB" style={{ fontSize: 21, lineHeight: 26, textAlign: "center" }}>
            {msg}
          </T>
          <T style={{ fontSize: 14, color: C.plum2, textAlign: "center" }}>{t("Mai ghé Bobine tiếp để giữ lửa nhé.")}</T>
        </Animated.View>
      </View>

      <Animated.View style={{ paddingHorizontal: 24, opacity: outro }}>
        <Ribbon variant="video" onPress={onClose} style={{ height: 58 }} textStyle={{ fontSize: 26 }}>
          {t("Tiếp tục học")}
          <Play size={20} color={C.cream} fill={C.cream} />
        </Ribbon>
      </Animated.View>
    </Animated.View>
  );
}

function Confetti({ burst }) {
  return (
    <View pointerEvents="none" style={{ position: "absolute", left: "50%", top: "50%", zIndex: 3 }}>
      {PIECES.map((p, i) => (
        <Animated.View
          key={i}
          style={{
            position: "absolute",
            width: p.w,
            height: p.h,
            borderRadius: p.round ? p.w / 2 : 1.5,
            backgroundColor: p.color,
            opacity: burst.interpolate({ inputRange: [0, 0.05, 0.7, 1], outputRange: [0, 1, 1, 0] }),
            transform: [
              { translateX: burst.interpolate({ inputRange: [0, 1], outputRange: [0, p.dx] }) },
              // up and out first, then gravity pulls it down
              { translateY: burst.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, p.dy * 0.9, p.dy + 90] }) },
              { rotate: burst.interpolate({ inputRange: [0, 1], outputRange: ["0deg", `${p.spin}deg`] }) },
            ],
          }}
        />
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  // explicit insets: StyleSheet.absoluteFillObject no longer exists in RN 0.88 (only react-native-web still has it)
  root: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 60, elevation: 60, backgroundColor: C.cream },
  strip: { borderRadius: 4, backgroundColor: C.plum, paddingHorizontal: 8, paddingVertical: 15 },
  frame: { height: FRAME_H, borderRadius: 3, alignItems: "center", justifyContent: "center" },
  mini: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: C.terra, alignItems: "center", justifyContent: "center", transform: [{ rotate: "-10deg" }] },
  empty: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderStyle: "dashed", borderColor: C.line },
  stamp: { position: "absolute", zIndex: 4, borderWidth: 3, borderColor: C.terra, backgroundColor: "rgba(254,242,226,0.92)", alignItems: "center", justifyContent: "center" },
  stampRing: { borderWidth: 1.5, borderStyle: "dashed", borderColor: C.terra, alignItems: "center", justifyContent: "center" },
});
