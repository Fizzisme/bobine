import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Image, ScrollView, View } from "react-native";
import { Check } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { C, IMG, RATIO } from "../theme";
import { Btn, Header, Holes, T, Ticket, clamp, useVW } from "../components/ui";
import { Spark } from "../components/icons";
import { useStore } from "../lib/store";
import { RATINGS, RATING_LABEL } from "../lib/srs";
import { doneOn } from "../lib/stats";
import { useGo } from "../lib/nav";
import { t } from "../lib/i18n";

export default function ResultScreen() {
  const go = useGo();
  const { vw } = useVW();
  const insets = useSafeAreaInsets();
  const { result, startSession, now, log, goalCards } = useStore();
  const today = doneOn(log, now);

  useEffect(() => {
    if (!result) go("/flashcards");
  }, [result, go]);
  if (!result) return null;

  const wrong = result.total - result.correct;
  // only quiz and fill-in check the answer; elsewhere the learner rated the card, so "chính xác" would overclaim
  const graded = result.mode === "quiz" || result.mode === "fill";
  // redo the missed cards; with none missed, the whole session again
  const redoIds = wrong > 0 ? result.wrongIds : result.ids ?? [];
  const redo = () => {
    startSession(result.mode, redoIds);
    go("/flashcards/review");
  };
  const mascotW = clamp(84, vw(28), 118);
  const dash = { hole: 6, gap: 6 };

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}>
      <View style={{ overflow: "hidden" }}>
        <Header>{null}</Header>
        {/* plum film strip across the top-right corner */}
        <View pointerEvents="none" style={{ position: "absolute", right: -16, top: -6, height: 40, width: 150, backgroundColor: C.plum, transformOrigin: "top right", transform: [{ rotate: "-24deg" }] }}>
          <Holes style={{ left: 6, right: 6, top: 4, height: 5 }} />
        </View>
      </View>
      <View style={{ flex: 1, alignItems: "center", gap: 8, paddingHorizontal: 16, paddingBottom: insets.bottom + 16, paddingTop: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Spark flip />
          <T f="dispB" style={{ fontSize: clamp(32, vw(10.4), 46), lineHeight: clamp(32, vw(10.4), 46) * 1.1 }}>
            {t("Hết suất ôn!")}
          </T>
          <Spark />
        </View>
        <Image source={IMG.mascotTicket} accessibilityLabel={t("Bobine vui mừng")} style={{ width: mascotW, height: mascotW / RATIO.mascotTicket }} resizeMode="contain" />
        <Ticket style={{ alignSelf: "stretch", borderRadius: 8, backgroundColor: C.terra, paddingHorizontal: 26, paddingBottom: 14, paddingTop: 18 }}>
          <Holes {...dash} style={{ left: 24, right: 24, top: 6, height: 4, opacity: 0.8 }} />
          <Holes {...dash} style={{ left: 24, right: 24, bottom: 6, height: 4, opacity: 0.8 }} />
          {result.total === 0 ? (
            <T f="dispSB" style={{ textAlign: "center", fontSize: 26, lineHeight: 32, color: C.cream }}>
              {t("Chưa chấm thẻ nào")}
            </T>
          ) : graded ? (
            <T style={{ textAlign: "center", color: C.cream }}>
              <T f="dispB" style={{ fontSize: 52, color: C.cream }}>
                {result.correct}/{result.total}
              </T>{" "}
              <T f="sansM" style={{ fontSize: 20, color: C.cream }}>
                {t("chính xác")}
              </T>
            </T>
          ) : (
            <T style={{ textAlign: "center", color: C.cream }}>
              <T f="sansM" style={{ fontSize: 20, color: C.cream }}>
                {t("Đã ôn")}
              </T>{" "}
              <T f="dispB" style={{ fontSize: 52, color: C.cream }}>
                {result.total}
              </T>{" "}
              <T f="sansM" style={{ fontSize: 20, color: C.cream }}>
                {t("thẻ")}
              </T>
            </T>
          )}
          <View style={{ marginHorizontal: 10, marginTop: 6, marginBottom: 8, height: 1, backgroundColor: "rgba(254,242,226,0.6)" }} />
          {result.total === 0 ? (
            <T f="sansM" style={{ textAlign: "center", fontSize: 17, lineHeight: 23, color: C.cream }}>
              {t("Bạn đã bỏ qua cả {n} thẻ. Lịch ôn của chúng giữ nguyên.", { n: result.skipped })}
            </T>
          ) : wrong > 0 ? (
            <T f="sansM" style={{ textAlign: "center", fontSize: 20, color: C.cream }}>
              <T f="dispB" style={{ fontSize: 26, color: C.cream }}>
                {wrong}
              </T>{" "}
              {t("thẻ cần ôn lại")}
            </T>
          ) : (
            <T f="sansM" style={{ textAlign: "center", fontSize: 20, color: C.cream }}>
              {t("Không còn thẻ nào cần ôn lại")}
            </T>
          )}
        </Ticket>
        {result.counts && result.total > 0 && (
          // how each card was rated, and what that means for tomorrow
          <View style={{ alignSelf: "stretch", gap: 8 }}>
            <View style={{ flexDirection: "row", gap: 6 }}>
              {RATINGS.map((r) => (
                <View key={r} style={{ flex: 1, alignItems: "center", borderRadius: 10, paddingVertical: 6, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.line }}>
                  <T f="dispB" style={{ fontSize: 22, color: RATE_FG[r] }}>
                    {result.counts[r]}
                  </T>
                  <T f="sansM" style={{ fontSize: 12.5, color: C.plum2 }}>
                    {t(RATING_LABEL[r])}
                  </T>
                </View>
              ))}
            </View>
            {!!result.skipped && <T style={{ textAlign: "center", fontSize: 14, color: C.plum2 }}>{t("Bỏ qua {n} thẻ", { n: result.skipped })}</T>}
          </View>
        )}
        {/* today's goal: rolls up from the count before this session to the count now */}
        <GoalRoll from={Math.max(0, today - result.total)} to={today} goal={goalCards} />
        {/* actions sit at the bottom of the screen */}
        <View style={{ flex: 1, minHeight: 8 }} />
        <View style={{ gap: 10, alignSelf: "stretch" }}>
          {redoIds.length > 0 && (
            <Btn v="plum" block onPress={redo}>
              {t("Ôn lại {n} thẻ", { n: redoIds.length })}
            </Btn>
          )}
          <Btn v="out" block onPress={() => go("/flashcards")}>
            {t("Quay về")}
          </Btn>
        </View>
      </View>
    </ScrollView>
  );
}

const RATE_FG = { again: C.bad, hard: C.plum, good: C.terra, easy: C.ok };

/**
 * Today's goal card. The number rolls upward like an odometer, one step per card reviewed this session
 * (`from` → `to`), while the bar fills alongside; when it stops, the number thumps and, if the goal is met,
 * a ✓ is stamped next to it.
 */
const ROW = 46;
function GoalRoll({ from, to, goal }) {
  const steps = Math.max(0, Math.min(to - from, 40)); // a long session still rolls in about the same time
  const start = to - steps;
  const reached = to >= goal;
  const roll = useRef(new Animated.Value(0)).current;
  const bar = useRef(new Animated.Value(Math.min(1, start / goal))).current;
  const thump = useRef(new Animated.Value(0)).current;
  const stamp = useRef(new Animated.Value(0)).current;
  const [done, setDone] = useState(steps === 0);

  useEffect(() => {
    const duration = steps === 0 ? 0 : Math.min(1400, 350 + steps * 110);
    const ease = Easing.out(Easing.cubic);
    Animated.sequence([
      Animated.delay(350),
      Animated.parallel([
        Animated.timing(roll, { toValue: 1, duration, easing: ease, useNativeDriver: true }),
        Animated.timing(bar, { toValue: Math.min(1, to / goal), duration, easing: ease, useNativeDriver: false }),
      ]),
    ]).start(() => {
      setDone(true);
      Animated.sequence([
        Animated.timing(thump, { toValue: 1, duration: 110, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.spring(thump, { toValue: 0, friction: 4, tension: 160, useNativeDriver: true }),
      ]).start();
      if (reached) Animated.timing(stamp, { toValue: 1, duration: 260, easing: Easing.in(Easing.quad), useNativeDriver: true }).start();
    });
  }, []);

  const color = reached ? C.ok : C.terra;
  const nums = Array.from({ length: steps + 1 }, (_, i) => start + i);
  return (
    <View
      accessible
      accessibilityLabel={t("Mục tiêu hôm nay: {a}/{b} thẻ", { a: to, b: goal })}
      style={{ alignSelf: "stretch", borderRadius: 14, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 14, gap: 8 }}
    >
      <T f="sansSB" style={{ fontSize: 12.5, color: C.plumMute, textTransform: "uppercase" }}>
        {t("Mục tiêu hôm nay")}
      </T>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        {/* odometer window: the column of numbers slides up and the next one comes in from below */}
        <Animated.View style={{ height: ROW, overflow: "hidden", transform: [{ scale: thump.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] }) }] }}>
          <Animated.View style={{ transform: [{ translateY: roll.interpolate({ inputRange: [0, 1], outputRange: [0, -steps * ROW] }) }] }}>
            {nums.map((n) => (
              <T key={n} f="dispB" style={{ height: ROW, fontSize: 40, lineHeight: ROW, textAlign: "right", color: done ? color : C.plum }}>
                {n}
              </T>
            ))}
          </Animated.View>
        </Animated.View>
        <T f="dispSB" style={{ fontSize: 22, color: C.plum2 }}>{`/ ${t("{n} thẻ", { n: goal })}`}</T>
        <View style={{ flex: 1 }} />
        {reached && (
          <Animated.View
            style={{
              width: 34,
              height: 34,
              borderRadius: 17,
              backgroundColor: C.ok,
              alignItems: "center",
              justifyContent: "center",
              opacity: stamp.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }),
              transform: [
                { scale: stamp.interpolate({ inputRange: [0, 0.7, 0.85, 1], outputRange: [2.6, 0.88, 1.08, 1] }) },
                { rotate: stamp.interpolate({ inputRange: [0, 0.7, 1], outputRange: ["-25deg", "0deg", "0deg"] }) },
              ],
            }}
          >
            <Check size={20} color="#fff" strokeWidth={3} />
          </Animated.View>
        )}
      </View>
      <View style={{ height: 10, borderRadius: 5, backgroundColor: C.cream2, overflow: "hidden" }}>
        <Animated.View style={{ height: "100%", borderRadius: 5, backgroundColor: color, width: bar.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }) }} />
      </View>
    </View>
  );
}
