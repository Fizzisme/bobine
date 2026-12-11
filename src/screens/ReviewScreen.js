import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { useNavigation, usePreventRemove } from "@react-navigation/native";
import { Check, CircleX, RotateCcw, Volume2, X } from "lucide-react-native";
import { C, F, shadowFloat } from "../theme";
import { Btn, Dur, Film, Header, Holes, Perf, Pop, Press, Scallop, Speak, SubBar, T, TChip, clamp, useVW } from "../components/ui";
import { speak } from "../lib/speech";
import { fmtTime, useStore } from "../lib/store";
import { RATING_LABEL } from "../lib/srs";
import { useGo } from "../lib/nav";
import { t } from "../lib/i18n";
import { posOf } from "../lib/data";
import Clip from "../components/Clip";
import RateButtons from "../components/RateButtons";
import { DictateStep, ShadowStep } from "../components/PracticeSteps";

const TITLE = { flip: "Lật thẻ", quiz: "Trắc nghiệm", fill: "Điền từ", dictate: "Nghe chép", shadow: "Nhại theo" };
const KIND_TAG = { word: "Từ vựng", phrase: "Cụm từ", sentence: "Câu" };
const FILLER = ["chờ đợi", "quay lại", "học thuộc", "đi bộ", "ngạc nhiên", "nhanh chóng"];

const canFill = (c) => c.kind !== "sentence" && c.sentence.toLowerCase().includes(c.text.toLowerCase());

export default function ReviewScreen({ route }) {
  // a new session (?k) starts from the first card again
  return <Review key={route.params?.k ?? "review"} />;
}

function Review() {
  const go = useGo();
  const navigation = useNavigation();
  const { session, saved, finishSession, showToast } = useStore();
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const started = useRef(false);
  const [done, setDone] = useState(false);
  // leaving mid-session (Back, swipe, Android Back, the Flashcard tab) first asks; `leave` = the navigation held back
  const [leave, setLeave] = useState(null);
  const rated = Object.keys(answers).length;
  usePreventRemove(rated > 0 && !done, ({ data }) => setLeave(data.action));

  const cards = useMemo(() => (session ? session.ids.map((id) => saved.find((x) => x.id === id)).filter(Boolean) : []), [session, saved]);

  useEffect(() => {
    if (!started.current && (!session || cards.length === 0)) navigation.navigate("Flashcards");
    else started.current = true;
  }, [session, cards.length, navigation]);

  // session over: take this screen off the stack before the result, so Back from Kết quả cannot rate the last card again
  useEffect(() => {
    if (!done) return;
    navigation.popToTop();
    go("/flashcards/result");
  }, [done]);

  const card = cards[idx];
  if (!session || !card) return null;

  const step = (() => {
    const st = session.mode === "mix" ? ["flip", "quiz", "fill"][idx % 3] : session.mode;
    return st === "fill" && !canFill(card) ? "quiz" : st;
  })();

  const advance = (next) => {
    if (idx + 1 < cards.length) setIdx(idx + 1);
    else {
      finishSession(next);
      setDone(true);
    }
  };
  // "Dừng": keep the cards rated so far, then go where the user was heading
  const stop = () => {
    const action = leave;
    setLeave(null);
    finishSession(answers);
    navigation.dispatch(action);
  };
  // a = "again" | "hard" | "good" | "easy" (flip card), or true / false (quiz, fill-in: good / again)
  const answer = (a) => {
    const next = { ...answers, [card.id]: a };
    setAnswers(next);
    // a mis-tap can be taken back while the next card shows (the last card ends the session, so it has no undo)
    if (idx + 1 < cards.length) {
      const was = { idx, answers };
      const r = a === true ? "good" : a === false ? "again" : a;
      showToast(t("Đã chấm {r}", { r: t(RATING_LABEL[r]) }), () => {
        setAnswers(was.answers);
        setIdx(was.idx);
      });
    }
    advance(next);
  };
  // skipping leaves the card's schedule as it was (it stays due); offered where the task is long (dictation, shadowing)
  const skip = () => {
    const next = { ...answers };
    delete next[card.id];
    setAnswers(next);
    advance(next);
  };
  const common = { card, onAnswer: answer };

  return (
    <View style={{ flex: 1 }}>
      <Header tag>{null}</Header>
      <SubBar title={t(TITLE[step])} count={`${idx + 1}/${cards.length}`} onBack={() => go("/flashcards")} />
      <Perf terra />
      <View style={[{ flex: 1, gap: 12, paddingHorizontal: 16, paddingBottom: 14, paddingTop: 16 }, step === "flip" && { backgroundColor: C.peach2 }]}>
        {step === "flip" && <FlipStep key={`${idx}-${card.id}`} {...common} />}
        {step === "quiz" && <QuizStep key={`${idx}-${card.id}`} {...common} all={saved} />}
        {step === "fill" && <FillStep key={`${idx}-${card.id}`} {...common} />}
        {step === "dictate" && <DictateStep key={`${idx}-${card.id}`} {...common} onSkip={skip} />}
        {step === "shadow" && <ShadowStep key={`${idx}-${card.id}`} {...common} onSkip={skip} />}
      </View>

      <Modal visible={!!leave} transparent animationType="fade" onRequestClose={() => setLeave(null)}>
        <Pressable style={s.backdrop} onPress={() => setLeave(null)}>
          <Pressable accessibilityRole="alert" style={s.dialog} onPress={() => {}}>
            <T f="dispSB" style={{ fontSize: 24, textAlign: "center" }}>
              {t("Dừng phiên ôn?")}
            </T>
            <T style={{ marginTop: 6, textAlign: "center", fontSize: 15, lineHeight: 21, color: C.plum2 }}>
              {t("Bạn đã chấm {n}/{total} thẻ. Các thẻ đã chấm sẽ được lưu.", { n: rated, total: cards.length })}
            </T>
            <View style={{ flexDirection: "row", gap: 10, marginTop: 18 }}>
              <Btn v="out" style={{ flex: 1 }} onPress={stop}>
                {t("Dừng")}
              </Btn>
              <Btn style={{ flex: 1 }} onPress={() => setLeave(null)}>
                {t("Ôn tiếp")}
              </Btn>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}


/** `.flip-in`: the card turns in from 70° around the Y axis. */
function FlipIn({ k, style, children }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    a.setValue(0);
    Animated.timing(a, { toValue: 1, duration: 220, useNativeDriver: true }).start();
  }, [k, a]);
  return <Animated.View style={[style, { opacity: a, transform: [{ perspective: 800 }, { rotateY: a.interpolate({ inputRange: [0, 1], outputRange: ["70deg", "0deg"] }) }] }]}>{children}</Animated.View>;
}

/** Highlight `word` inside `sentence` (case-insensitive) with the given style. */
function Marked({ sentence, word, markStyle, style, f }) {
  const at = sentence.toLowerCase().indexOf(word.toLowerCase());
  if (at < 0) return <T f={f} style={style}>{sentence}</T>;
  return (
    <T f={f} style={style}>
      {sentence.slice(0, at)}
      <T f={f} style={[style, markStyle]}>
        {sentence.slice(at, at + word.length)}
      </T>
      {sentence.slice(at + word.length)}
    </T>
  );
}

/* ---------- MH-10a / MH-10b ---------- */
// one flip = the card turns 180° around Y; each face shows only on its half of the turn
const FLIP_MS = 460;
const face = (rot, from) => ({
  opacity: rot.interpolate({ inputRange: [0, 0.5, 0.5001, 1], outputRange: from === 0 ? [1, 1, 0, 0] : [0, 0, 1, 1] }),
  transform: [{ perspective: 1200 }, { rotateY: rot.interpolate({ inputRange: [0, 1], outputRange: from === 0 ? ["0deg", "180deg"] : ["-180deg", "0deg"] }) }],
});

/** Kind chip + word-class chip (when known), on both faces of the card. */
function CardChips({ card }) {
  const pos = posOf(card);
  return (
    <View style={{ flexDirection: "row", gap: 6 }}>
      <TChip>{t(KIND_TAG[card.kind])}</TChip>
      {pos && pos !== KIND_TAG[card.kind] && <TChip style={{ backgroundColor: C.apricot }}>{t(pos)}</TChip>}
    </View>
  );
}

function FlipStep({ card, onAnswer }) {
  const { vw } = useVW();
  const [back, setBack] = useState(false);
  const rot = useRef(new Animated.Value(0)).current;
  // flips both ways, as often as the learner likes
  const flip = () => {
    const to = back ? 0 : 1;
    setBack(!back);
    Animated.timing(rot, { toValue: to, duration: FLIP_MS, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }).start();
  };
  // size by length so a long word (e.g. "reservation") still fits the card on one line
  const n = card.text.length;
  const frontSize = n <= 6 ? clamp(52, vw(16), 64) : n <= 10 ? clamp(40, vw(12), 50) : clamp(30, vw(9), 40);
  const backSize = n <= 6 ? clamp(44, vw(13), 52) : n <= 10 ? clamp(34, vw(10), 42) : clamp(28, vw(8), 36);
  // a single word stays on one line (shrinks if still too wide) with room for descenders (y, g, p)
  const oneWord = !card.text.includes(" ");
  const fit = oneWord ? { numberOfLines: 1, adjustsFontSizeToFit: true, minimumFontScale: 0.6 } : {};
  const lh = oneWord ? 1.35 : 1.25; // phrases too: 1.1 clips descenders (y, g, p) on Android
  const hint = (label) => (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <RotateCcw size={16} color={C.plumMute} />
      <T style={{ fontSize: 13.5, color: C.plumMute }}>{label}</T>
    </View>
  );

  return (
    <>
      <FlipIn k="front" style={[{ flex: 1, minHeight: 0 }, s.cardShadow]}>
        <Animated.View pointerEvents={back ? "none" : "auto"} style={[StyleSheet.absoluteFill, face(rot, 0)]}>
          <Pressable accessibilityRole="button" accessibilityLabel={t("Chạm để lật thẻ")} onPress={flip} style={{ flex: 1 }}>
            <Scallop style={[s.card, { alignItems: "center", justifyContent: "center", gap: 12, padding: 20 }]}>
              <View style={{ position: "absolute", left: 24, top: 18 }}>
                <CardChips card={card} />
              </View>
              <T f="dispB" tight style={{ alignSelf: "stretch", textAlign: "center", fontSize: frontSize, lineHeight: frontSize * lh }} {...fit}>
                {card.text}
              </T>
              <Speak text={card.text} size={54} />
              <View style={{ position: "absolute", bottom: 20 }}>{hint(t("Chạm để lật thẻ"))}</View>
            </Scallop>
          </Pressable>
        </Animated.View>
        <Animated.View pointerEvents={back ? "auto" : "none"} style={[StyleSheet.absoluteFill, face(rot, 1)]}>
          <Pressable accessibilityRole="button" accessibilityLabel={t("Chạm để lật lại")} onPress={flip} style={{ flex: 1 }}>
            <Scallop style={s.card}>
              <ScrollView contentContainerStyle={{ alignItems: "center", gap: 6, paddingHorizontal: 28, paddingVertical: 16 }}>
                <CardChips card={card} />
                <T f="dispB" tight style={{ alignSelf: "stretch", textAlign: "center", fontSize: backSize, lineHeight: backSize * lh }} {...fit}>
                  {card.text}
                </T>
                {card.ipa && <T style={{ fontSize: 22 }}>/{card.ipa}/</T>}
                <Speak text={card.text} size={42} />
                <View style={{ marginTop: 2, transform: [{ rotate: "-1deg" }], borderRadius: 4, backgroundColor: C.apricot, paddingHorizontal: 18 }}>
                  <T f="dispB" style={{ textAlign: "center", fontSize: clamp(22, vw(7), 30), lineHeight: clamp(22, vw(7), 30) * 1.25 }}>
                    {card.vi}
                  </T>
                </View>
                <View style={{ marginVertical: 6, height: 1, alignSelf: "stretch", backgroundColor: C.terra, opacity: 0.5 }} />
                {card.kind !== "sentence" ? (
                  <Marked f="quote" sentence={card.sentence} word={card.text} style={{ textAlign: "center", fontSize: clamp(17, vw(5.4), 21), lineHeight: clamp(17, vw(5.4), 21) * 1.375 }} markStyle={{ fontFamily: F.quoteSB, color: C.terra }} />
                ) : (
                  <T f="quote" style={{ textAlign: "center", fontSize: clamp(17, vw(5.4), 21), lineHeight: clamp(17, vw(5.4), 21) * 1.375 }}>
                    {card.sentence}
                  </T>
                )}
                <Clip videoId={card.videoId} start={card.time} thumb={card.thumb} active={back} />
                <View style={{ marginTop: 6 }}>{hint(t("Chạm để lật lại"))}</View>
              </ScrollView>
            </Scallop>
          </Pressable>
        </Animated.View>
      </FlipIn>
      {/* Anki-style answer, shown from the start: how well it was remembered decides when the card comes back (shown under each label) */}
      <RateButtons card={card} onAnswer={onAnswer} />
    </>
  );
}

/* ---------- MH-11 ---------- */
function QuizStep({ card, onAnswer, all }) {
  const { vw } = useVW();
  const [options] = useState(() => {
    const others = [...new Set(all.filter((x) => x.id !== card.id && x.vi !== card.vi).map((x) => x.vi))];
    const pool = [...others.sort(() => Math.random() - 0.5), ...FILLER.filter((f) => !others.includes(f) && f !== card.vi)];
    return [card.vi, ...pool.slice(0, 3)].sort(() => Math.random() - 0.5);
  });
  const [sel, setSel] = useState(null);
  const [checked, setChecked] = useState(false);
  const right = options.indexOf(card.vi);
  const ok = sel === right;
  // picking the meaning out of 4 is easier than recalling it, so a right answer only counts as "Khó" (Anki: hard)
  const rating = ok ? "hard" : "again";
  const long = card.text.length > 10;
  // on "Kiểm tra": the ✓ / ✗ mark is stamped into the answer's empty circle; then a right pick bumps, a wrong one tilts up and down (~0.3s)
  const stamp = useRef(new Animated.Value(0)).current;
  const jolt = useRef(new Animated.Value(0)).current;
  const check = () => {
    setChecked(true);
    Animated.timing(stamp, { toValue: 1, duration: 260, easing: Easing.in(Easing.quad), useNativeDriver: true }).start();
    const step = (v) => Animated.timing(jolt, { toValue: v, duration: 50, easing: Easing.linear, useNativeDriver: true });
    Animated.sequence(ok ? [Animated.delay(180), step(1), step(0)] : [Animated.delay(180), step(1), step(-1), step(0.6), step(0)]).start();
  };
  // stamp: comes down big and tilted, thuds into the circle, a quick overshoot settles it
  const stampStyle = {
    opacity: stamp.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }),
    transform: [
      { scale: stamp.interpolate({ inputRange: [0, 0.7, 0.85, 1], outputRange: [2.6, 0.88, 1.08, 1] }) },
      { rotate: stamp.interpolate({ inputRange: [0, 0.7, 1], outputRange: ["-25deg", "0deg", "0deg"] }) },
    ],
  };
  const joltStyle = ok
    ? { transform: [{ scale: jolt.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] }) }] }
    : { transform: [{ rotate: jolt.interpolate({ inputRange: [-1, 1], outputRange: ["-1.6deg", "1.6deg"] }) }] }; // a small tilt, not a side-to-side shake

  return (
    <Pop k={card.id} style={{ flex: 1 }}>
     <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, gap: 12 }}>
      <View style={{ marginTop: 12, flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
        <View style={s.quizWord}>
          <Holes style={{ left: 6, right: 6, top: 5, height: 5 }} />
          <Holes style={{ left: 6, right: 6, bottom: 5, height: 5 }} />
          <T f="dispB" style={{ color: C.cream, fontSize: long ? clamp(22, vw(6.6), 28) : clamp(26, vw(8), 34), lineHeight: (long ? clamp(22, vw(6.6), 28) : clamp(26, vw(8), 34)) * 1.3 }}>
            {card.text}
          </T>
        </View>
        <T f="dispB" style={{ fontSize: clamp(24, vw(7.4), 30), lineHeight: clamp(24, vw(7.4), 30) * 1.3 }}>
          {t("nghĩa là gì?")}
        </T>
      </View>

      <View style={{ marginTop: 8, gap: 10 }} accessibilityRole="radiogroup" accessibilityLabel={t("Các đáp án")}>
        {options.map((o, i) => {
          const picked = sel === i;
          const state = !checked ? (picked ? "pick" : "idle") : i === right ? "right" : picked ? "wrong" : "idle";
          const box = {
            idle: { borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper },
            pick: { borderWidth: 2.5, borderColor: C.plum, backgroundColor: C.peach2 }, // the app's "selected" fill, unlike bad100
            right: { borderWidth: 2.5, borderColor: C.ok, backgroundColor: C.ok100 },
            wrong: { borderWidth: 2.5, borderColor: C.bad, backgroundColor: C.bad100 },
          }[state];
          return (
            <Animated.View key={o} style={checked && picked ? joltStyle : null}>
            <Pressable accessibilityRole="radio" accessibilityState={{ checked: picked }} disabled={checked} onPress={() => setSel(i)} style={[s.option, box]}>
              {state === "idle" && <View style={s.dot} />}
              {state === "pick" && (
                <View style={[s.mark, { backgroundColor: C.plum }]}>
                  <Check size={16} color={C.cream} />
                </View>
              )}
              {(state === "right" || state === "wrong") && (
                <View style={s.markSlot}>
                  <View style={s.dot} />
                  <Animated.View style={[s.mark, s.stamped, { backgroundColor: state === "right" ? C.ok : C.bad }, stampStyle]}>
                    {state === "right" ? <Check size={16} color={C.paper} strokeWidth={3} /> : <X size={16} color={C.paper} strokeWidth={3} />}
                  </Animated.View>
                </View>
              )}
              <T f={picked || state === "right" ? "sansSB" : "sansM"} style={{ flex: 1, fontSize: 17, lineHeight: 23 }}>
                {o}
              </T>
            </Pressable>
            </Animated.View>
          );
        })}
      </View>

      <View style={{ flex: 1, minHeight: 8 }} />
      <Btn block style={{ minHeight: 56 }} textStyle={{ fontSize: 26 }} disabled={sel === null} onPress={() => (checked ? onAnswer(rating) : check())}>
        {checked ? t("Tiếp tục") : t("Kiểm tra")}
      </Btn>
     </ScrollView>
    </Pop>
  );
}

/* ---------- MH-12 ---------- */
const FILL_LABEL = { again: "Chưa thuộc", hard: "Gõ nhầm thôi" };

/**
 * Fill in the missing word. A wrong try only shakes the box and stays editable (people often mistype);
 * "Xem đáp án" shows the word and lets the learner say whether they knew it ("Gõ nhầm thôi") or not.
 * Right on the first try = Nhớ, right after a wrong try = Khó.
 */
function FillStep({ card, onAnswer }) {
  const { vw, vh } = useVW();
  const [val, setVal] = useState("");
  const [state, setState] = useState("typing"); // typing | wrong | right | revealed
  const [tries, setTries] = useState(0); // wrong attempts
  const shake = useRef(new Animated.Value(0)).current;
  const bump = useRef(new Animated.Value(0)).current;
  const at = card.sentence.toLowerCase().indexOf(card.text.toLowerCase());
  const done = state === "right" || state === "revealed";
  const fs = clamp(24, vw(7.4), 34);
  const blank = "_".repeat(Math.max(3, card.text.length));

  const check = () => {
    const v = val.trim();
    if (!v || done) return;
    if (v.toLowerCase() === card.text.toLowerCase()) {
      setState("right");
      Animated.sequence([
        Animated.timing(bump, { toValue: 1, duration: 110, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.spring(bump, { toValue: 0, friction: 4, tension: 160, useNativeDriver: true }),
      ]).start();
    } else {
      setState("wrong");
      setTries((n) => n + 1);
      const step = (to) => Animated.timing(shake, { toValue: to, duration: 45, easing: Easing.linear, useNativeDriver: true });
      Animated.sequence([step(1), step(-1), step(0.6), step(-0.6), step(0)]).start();
    }
  };
  const edit = (v) => {
    setVal(v);
    if (state === "wrong") setState("typing");
  };
  const tone = state === "right" ? C.ok : state === "wrong" ? C.bad : state === "revealed" ? C.terra : C.plum;

  return (
    <Pop k={card.id} style={{ flex: 1, gap: 12 }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 12 }} keyboardShouldPersistTaps="handled">
        <View>
          <Film variant="v" source={card.thumb} imgH={clamp(96, vh(17), 128)} />
          <Press accessibilityLabel={t("Nghe cả câu")} onPress={() => speak(card.sentence)} style={s.listen}>
            <Volume2 size={20} color={C.cream} />
          </Press>
        </View>
        <T f="dispB" style={{ marginTop: 18, textAlign: "center", fontSize: fs, lineHeight: fs * 1.3 }}>
          “ {card.sentence.slice(0, at)}
          {/* the blank shows what is being typed, in green, so it reads as "this goes here" */}
          <T f="dispB" style={{ fontSize: fs, color: done || state === "wrong" ? tone : val.trim() ? C.ok : C.plum, textDecorationLine: done || val.trim() ? "underline" : "none" }}>
            {done ? card.text : val.trim() || blank}
          </T>
          {card.sentence.slice(at + card.text.length)} ”
        </T>
        <T f="quote" style={{ marginTop: -4, textAlign: "center", fontSize: 17, color: C.plum2 }}>
          {card.sentenceVi}
        </T>
        {/* what kind of word is missing: a hint before typing */}
        <View style={{ alignItems: "center" }}>
          <CardChips card={card} />
        </View>

        <Animated.View
          style={[
            s.fill,
            { borderWidth: state === "typing" ? 1.5 : 2, borderColor: state === "typing" ? C.plum : tone },
            state === "right" && { backgroundColor: C.ok100 },
            {
              transform: [
                { translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-8, 8] }) },
                { scale: bump.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] }) },
              ],
            },
          ]}
        >
          <TextInput
            autoFocus
            value={val}
            onChangeText={edit}
            onSubmitEditing={check}
            editable={!done}
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            placeholder={t("Nhập từ còn thiếu")}
            placeholderTextColor={C.plumMute}
            accessibilityLabel={t("Từ còn thiếu")}
            returnKeyType="done"
            blurOnSubmit={false}
            // one size while typing (no jump from the placeholder), and the full box height so y / g / p are not cut
            style={{ flex: 1, minWidth: 0, height: "100%", fontSize: 19, fontFamily: F.sansM, color: state === "right" ? C.ok : C.plum, paddingVertical: 0, ...(state === "revealed" && val.trim() && { color: C.bad, textDecorationLine: "line-through" }), textAlignVertical: "center", ...(Platform.OS === "web" ? { outlineStyle: "none" } : null) }}
          />
          {!!val && !done && (
            <Press accessibilityLabel={t("Xoá")} onPress={() => edit("")} hitSlop={11}>
              <CircleX size={22} color={C.plumMute} />
            </Press>
          )}
          {state === "right" && (
            <View style={[s.mark, { backgroundColor: C.ok }]}>
              <Check size={16} color={C.paper} strokeWidth={3} />
            </View>
          )}
        </Animated.View>
      </ScrollView>

      {state === "revealed" ? (
        <View style={{ gap: 8 }}>
          <T f="sansSB" style={{ textAlign: "center", fontSize: 14, color: C.plum2 }}>
            {t("Bạn thuộc từ này chưa?")}
          </T>
          <RateButtons card={card} onAnswer={onAnswer} ratings={["again", "hard"]} labels={FILL_LABEL} title="Bạn thuộc từ này chưa?" />
        </View>
      ) : state === "right" ? (
        <Btn block style={{ minHeight: 52 }} textStyle={{ fontSize: 26 }} onPress={() => onAnswer(tries ? "hard" : "good")}>
          {t("Tiếp tục")}
        </Btn>
      ) : (
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Btn v="out" style={{ flex: 1, minHeight: 52 }} textStyle={{ fontSize: 20 }} onPress={() => setState("revealed")}>
            {t("Xem đáp án")}
          </Btn>
          <Btn style={{ flex: 1.3, minHeight: 52 }} textStyle={{ fontSize: 26 }} disabled={!val.trim()} onPress={check}>
            {t("Kiểm tra")}
          </Btn>
        </View>
      )}
    </Pop>
  );
}

const s = StyleSheet.create({
  // leave-session dialog: same look as GoalPicker
  backdrop: { flex: 1, backgroundColor: "rgba(30,15,21,0.45)", alignItems: "center", justifyContent: "center", padding: 24 },
  dialog: { width: "100%", maxWidth: 360, borderRadius: 20, backgroundColor: C.cream, padding: 20, ...shadowFloat },
  cardShadow: { shadowColor: "#3a1b28", shadowOpacity: 0.18, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  card: { flex: 1, borderRadius: 6, backgroundColor: C.paper },
  quizWord: { maxWidth: "100%", transform: [{ rotate: "-3deg" }], borderRadius: 4, backgroundColor: C.terra, paddingHorizontal: 14, paddingVertical: 16 },
  // grows with the answer: a 2-line answer keeps the same space above and below
  option: { minHeight: 54, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 14, paddingHorizontal: 16 },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.plumMute, backgroundColor: C.paper },
  markSlot: { width: 24, height: 24, alignItems: "center", justifyContent: "center" },
  stamped: { position: "absolute", left: 0, top: 0 },
  mark: { width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  listen: { position: "absolute", bottom: -23, left: "50%", marginLeft: -25, width: 50, height: 50, borderRadius: 25, backgroundColor: C.terra, alignItems: "center", justifyContent: "center", borderWidth: 3, borderColor: C.cream },
  fill: { height: 54, flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 10, backgroundColor: C.paper, paddingHorizontal: 14 },
});
