import { useEffect, useRef, useState } from "react";
import { Animated, Dimensions, Image, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Check, ChevronLeft, MessagesSquare } from "lucide-react-native";
import { C, IMG, RATIO } from "../theme";
import { Btn, Perf, Pop, Press, T } from "../components/ui";
import { GoalChatIcon, GoalMoviesIcon, GoalStudyIcon, GoalTravelIcon, GoalWorkIcon, TOPIC_ICON } from "../components/icons";
import { LEVELS, PLACEMENT, TOPICS } from "../lib/data";
import { GOALS as CARD_GOALS } from "../lib/stats";
import { useStore } from "../lib/store";
import { useGo } from "../lib/nav";
import { t } from "../lib/i18n";

const GOALS = [
  { id: "work", label: "Công việc", Icon: GoalWorkIcon },
  { id: "travel", label: "Du lịch", Icon: GoalTravelIcon },
  { id: "study", label: "Học tập & thi cử", Icon: GoalStudyIcon },
  { id: "daily", label: "Giao tiếp hằng ngày", Icon: GoalChatIcon },
  { id: "fun", label: "Xem phim, giải trí", Icon: GoalMoviesIcon },
];

const LEVEL_DESC = {
  A1: "Mới bắt đầu, biết vài từ cơ bản",
  A2: "Hiểu câu đơn giản về chủ đề quen thuộc",
  B1: "Giao tiếp được các tình huống thường ngày",
  B2: "Nghe hiểu khá tốt, nói khá tự tin",
  C1: "Gần như thành thạo, hiểu cả hội thoại nhanh",
};

// the last step sets the daily review goal (cards / day, `goalCards`): the same choices as GoalPicker, so it is the
// number Cá nhân, Kết quả and Cài đặt show and let the learner change
const STEPS = ["goal", "level", "interests", "cards"];

const TITLES = {
  goal: { q: "Bạn học tiếng Anh để làm gì?", hint: "Chọn mục tiêu chính của bạn" },
  level: { q: "Trình độ tiếng Anh của bạn?", hint: "Chọn mức gần đúng nhất" },
  interests: { q: "Bạn thích chủ đề nào?", hint: "Chọn một hoặc nhiều chủ đề" },
  cards: { q: "Mỗi ngày ôn bao nhiêu thẻ?", hint: "Bạn có thể đổi lại trong Cài đặt" },
};

export default function StartScreen() {
  const go = useGo();
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const { level, interests, goal, goalCards, setProfile } = useStore();
  const only = route.params?.only === "level"; // Cá nhân → Đổi trình độ: just this step
  const steps = only ? ["level"] : STEPS;
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [testOpen, setTestOpen] = useState(false);

  const key = steps[step];
  const canNext = key === "goal" ? !!goal : key === "interests" ? interests.length > 0 : true;

  const next = () => {
    if (only) return navigation.canGoBack() ? navigation.goBack() : go("/profile");
    if (step + 1 < STEPS.length) setStep(step + 1);
    else {
      setProfile({ onboarded: true });
      setDone(true);
    }
  };
  const back = () => (step > 0 ? setStep(step - 1) : navigation.goBack());
  // right after signing up (history was reset) the first step has nowhere to go back to: no back button rather than
  // one that drops a fresh account on the welcome screen
  const canBack = step > 0 || navigation.canGoBack();
  const toggleInterest = (topic) => setProfile({ interests: interests.includes(topic) ? interests.filter((x) => x !== topic) : [...interests, topic] });

  if (done)
    return (
      <Pop k="done" style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 12, paddingHorizontal: 24, paddingBottom: 32 }}>
        <Image source={IMG.mascotCheer} style={{ width: 120, height: 120 / RATIO.mascotCheer }} resizeMode="contain" />
        <T f="dispB" style={{ fontSize: 40, lineHeight: 42, textTransform: "uppercase", textAlign: "center" }}>
          {t("Đã sẵn sàng!")}
        </T>
        <T style={{ color: C.plum2, textAlign: "center" }}>{t("Bobine đã chọn video phù hợp với bạn.")}</T>
        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 6 }}>
          <View style={[s.pill, { backgroundColor: C.terra }]}>
            <T f="sansSB" style={{ fontSize: 14, color: C.cream }}>
              {t("Trình độ {level}", { level })}
            </T>
          </View>
          {interests.map((topic) => (
            <View key={topic} style={s.pill}>
              <T f="sansSB" style={{ fontSize: 14 }}>
                {t(topic)}
              </T>
            </View>
          ))}
          <View style={s.pill}>
            <T f="sansSB" style={{ fontSize: 14 }}>
              {t("{n} thẻ / ngày", { n: goalCards })}
            </T>
          </View>
        </View>
        <Btn block style={{ marginTop: 16, minHeight: 56, width: "100%", maxWidth: 320 }} textStyle={{ fontSize: 24, textTransform: "uppercase" }} onPress={() => go("/home", { reset: true })}>
          {t("Bắt đầu học")}
        </Btn>
      </Pop>
    );

  return (
    <View style={{ flex: 1 }}>
      {/* top bar: back + progress */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 12, paddingVertical: 8 }}>
        {canBack ? (
          <Press accessibilityLabel={t("Quay lại")} onPress={back} style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }}>
            <ChevronLeft size={26} color={C.plum} />
          </Press>
        ) : (
          <View style={{ width: 40, height: 40 }} />
        )}
        {only ? (
          <T f="dispSB" style={{ flex: 1, fontSize: 20 }}>
            {t("Đổi trình độ")}
          </T>
        ) : (
          <>
            <View style={s.progress} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: STEPS.length, now: step + 1 }} accessibilityLabel={t("Tiến độ khảo sát")}>
              <View style={{ height: "100%", borderRadius: 6, backgroundColor: C.terra, width: `${((step + 1) / STEPS.length) * 100}%` }} />
            </View>
            <T f="sansSB" style={{ width: 36, textAlign: "right", fontSize: 14, color: C.plumMute }}>
              {step + 1}/{STEPS.length}
            </T>
          </>
        )}
      </View>

      <Pop k={key} style={{ flex: 1 }}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12, paddingTop: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 12 }}>
            <Image source={IMG.mascotPeek} style={{ width: 56, height: 56 / RATIO.mascotPeek }} resizeMode="contain" />
            <View style={s.bubble}>
              <View style={s.bubbleTail} />
              <T f="dispSB" style={{ fontSize: 24, lineHeight: 30 }}>
                {t(TITLES[key].q)}
              </T>
            </View>
          </View>
          <T style={{ marginBottom: 12, marginTop: 12, fontSize: 14, color: C.plumMute }}>{t(TITLES[key].hint)}</T>

          <View style={{ gap: 10 }}>
            {key === "goal" && GOALS.map(({ id, label, Icon }) => <Option key={id} on={goal === id} onPress={() => setProfile({ goal: id })} icon={<Icon size={22} />} label={t(label)} colored radio />)}

            {key === "level" && (
              <>
                {LEVELS.map((l) => (
                  <Option key={l} on={level === l} onPress={() => setProfile({ level: l })} badge={l} label={t(LEVEL_DESC[l])} radio />
                ))}
                <View style={s.testBox}>
                  <View>
                    <T f="dispSB" style={{ fontSize: 20, lineHeight: 24, textAlign: "center" }}>
                      {t("Chưa rõ trình độ?")}
                    </T>
                    <T style={{ marginTop: 2, fontSize: 14, color: C.plum2, textAlign: "center" }}>{t("Làm thử {n} câu, Bobine gợi ý mức phù hợp.", { n: PLACEMENT.length })}</T>
                  </View>
                  <Btn v="apri" block textStyle={{ textTransform: "uppercase" }} onPress={() => setTestOpen(true)}>
                    {t("Làm bài kiểm tra")}
                  </Btn>
                </View>
              </>
            )}

            {key === "interests" &&
              TOPICS.map((topic) => {
                const Icon = TOPIC_ICON[topic] ?? MessagesSquare;
                return <Option key={topic} on={interests.includes(topic)} onPress={() => toggleInterest(topic)} icon={<Icon size={22} color={C.plum} />} label={t(topic)} colored />;
              })}

            {key === "cards" && CARD_GOALS.map((g) => <Option key={g.n} on={goalCards === g.n} onPress={() => setProfile({ goalCards: g.n })} label={t("{n} thẻ / ngày", { n: g.n })} sub={t(g.d)} radio />)}
          </View>
        </ScrollView>
      </Pop>

      <View style={{ borderTopWidth: 1, borderTopColor: C.line, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 24 + insets.bottom }}>
        <Btn block disabled={!canNext} style={{ minHeight: 54 }} textStyle={{ fontSize: 24, textTransform: "uppercase" }} onPress={next}>
          {only ? t("Lưu") : step + 1 < STEPS.length ? t("Tiếp tục") : t("Hoàn tất")}
        </Btn>
      </View>

      {testOpen && (
        <PlacementTest
          onClose={() => setTestOpen(false)}
          onDone={(l) => {
            setProfile({ level: l });
            setTestOpen(false);
          }}
        />
      )}
    </View>
  );
}

function Option({ on, onPress, icon, badge, label, sub, radio, colored }) {
  return (
    <Pressable
      accessibilityRole={radio ? "radio" : "checkbox"}
      accessibilityState={{ checked: on }}
      onPress={onPress}
      style={({ pressed }) => [s.option, on ? { borderWidth: 2.5, borderColor: C.terra, backgroundColor: C.peach2 } : { borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper }, pressed && { transform: [{ scale: 0.99 }] }]}
    >
      {icon && <View style={[s.optIcon, { backgroundColor: on && !colored ? C.terra : C.peach }]}>{icon}</View>}
      {badge && (
        <View style={[s.badge, { backgroundColor: on ? C.terra : C.peach }]}>
          <T f="dispSB" style={{ fontSize: 20, color: on ? C.cream : C.plum }}>
            {badge}
          </T>
        </View>
      )}
      <View style={{ flex: 1, minWidth: 0 }}>
        <T f="sansM" style={{ fontSize: 16, lineHeight: 22 }}>
          {label}
        </T>
        {sub && <T style={{ fontSize: 12.5, color: C.plumMute }}>{sub}</T>}
      </View>
      {on && (
        <View style={s.check}>
          <Check size={16} color={C.cream} />
        </View>
      )}
    </Pressable>
  );
}

function PlacementTest({ onClose, onDone }) {
  const [i, setI] = useState(0);
  // the option picked for each question: a pick is only kept when "Tiếp" is pressed, and "Câu trước" can revisit it
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const score = answers.filter((a, k) => a === PLACEMENT[k].answer).length;
  const sel = answers[i];
  const rise = useRef(new Animated.Value(Dimensions.get("window").height)).current;
  useEffect(() => {
    Animated.timing(rise, { toValue: 0, duration: 220, useNativeDriver: true }).start();
  }, [rise]);

  const pick = (idx) => setAnswers((list) => Object.assign([...list], { [i]: idx }));
  const nextQ = () => {
    if (i + 1 < PLACEMENT.length) return setI(i + 1);
    setResult(score <= 1 ? "A1" : score === 2 ? "A2" : score === 3 ? "B1" : score === 4 ? "B2" : "C1");
  };

  return (
    <Animated.View accessibilityViewIsModal accessibilityLabel={t("Bài kiểm tra trình độ")} style={[s.test, { transform: [{ translateY: rise }] }]}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16 }}>
        <Press accessibilityLabel={t("Quay lại")} onPress={onClose} style={{ marginLeft: -8, width: 40, height: 40, alignItems: "center", justifyContent: "center" }}>
          <ChevronLeft size={26} color={C.plum} />
        </Press>
        <T f="dispSB" style={{ flex: 1, fontSize: 24 }}>
          {t("Kiểm tra trình độ")}
        </T>
      </View>
      <View style={{ marginTop: 4 }}>
        <Perf terra />
      </View>
      {result ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 12, paddingHorizontal: 16 }}>
          <Image source={IMG.mascotCheer} style={{ width: 96, height: 96 / RATIO.mascotCheer }} resizeMode="contain" />
          <T style={{ fontSize: 16 }}>{t("Trình độ gợi ý của bạn")}</T>
          <T f="dispB" style={{ fontSize: 72, lineHeight: 80, color: C.terra }}>
            {result}
          </T>
          <T style={{ fontSize: 14, color: C.plumMute }}>
            {t("Bạn đúng {score}/{n} câu.", { score, n: PLACEMENT.length })}
          </T>
          <Btn block style={{ marginTop: 16 }} onPress={() => onDone(result)}>
            {t("Dùng trình độ này")}
          </Btn>
        </View>
      ) : (
        <View style={{ flex: 1, gap: 12, paddingTop: 20, paddingHorizontal: 16 }}>
          <T f="sansSB" style={{ fontSize: 14, color: C.plumMute }}>
            {t("Câu {i}/{n}", { i: i + 1, n: PLACEMENT.length })}
          </T>
          <T f="dispSB" style={{ fontSize: 30, lineHeight: 36 }}>
            {PLACEMENT[i].q}
          </T>
          <View accessibilityRole="radiogroup" style={{ marginTop: 8, gap: 10 }}>
            {PLACEMENT[i].options.map((o, idx) => (
              <Press key={o} accessibilityRole="radio" accessibilityState={{ checked: sel === idx }} onPress={() => pick(idx)} style={[s.answer, sel === idx && { borderWidth: 2.5, borderColor: C.terra, backgroundColor: C.peach2 }]}>
                <T f="sansM" style={{ fontSize: 18 }}>
                  {o}
                </T>
              </Press>
            ))}
          </View>
          <View style={{ flex: 1 }} />
          <View style={{ flexDirection: "row", gap: 10 }}>
            {i > 0 && (
              <Btn v="out" style={{ flex: 1 }} onPress={() => setI(i - 1)}>
                {t("‹ Câu trước")}
              </Btn>
            )}
            <Btn style={{ flex: 1.4 }} disabled={sel === undefined} onPress={nextQ}>
              {i + 1 < PLACEMENT.length ? t("Tiếp") : t("Xem kết quả")}
            </Btn>
          </View>
        </View>
      )}
    </Animated.View>
  );
}

const s = StyleSheet.create({
  pill: { height: 28, justifyContent: "center", borderRadius: 8, backgroundColor: C.peach, paddingHorizontal: 12 },
  progress: { flex: 1, height: 12, overflow: "hidden", borderRadius: 6, backgroundColor: C.line },
  bubble: { flexShrink: 1, borderRadius: 16, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, paddingHorizontal: 14, paddingVertical: 10 },
  bubbleTail: { position: "absolute", left: -7, bottom: 16, width: 12, height: 12, transform: [{ rotate: "45deg" }], borderLeftWidth: 1.5, borderBottomWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper },
  testBox: { marginTop: 4, gap: 12, borderRadius: 14, borderWidth: 1.5, borderStyle: "dashed", borderColor: C.terra, backgroundColor: C.peach2, padding: 14 },
  option: { minHeight: 58, flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 8 },
  optIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  badge: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  check: { width: 24, height: 24, borderRadius: 12, backgroundColor: C.terra, alignItems: "center", justifyContent: "center" },
  test: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 40, backgroundColor: C.cream, paddingTop: 12, paddingBottom: 16 },
  answer: { minHeight: 54, justifyContent: "center", borderRadius: 14, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, paddingHorizontal: 16 },
});
