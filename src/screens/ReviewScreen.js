import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Image, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Check, CircleX, RotateCcw, Volume2, X } from "lucide-react-native";
import { C, F, IMG, RATIO } from "../theme";
import { Btn, Dur, Film, Header, Holes, Perf, Pop, Press, Scallop, Speak, SubBar, T, TChip, clamp, useVW } from "../components/ui";
import { speak } from "../lib/speech";
import { fmtTime, useStore } from "../lib/store";
import { useGo } from "../lib/nav";
import { t } from "../lib/i18n";
import { posOf } from "../lib/data";
import Clip from "../components/Clip";
import { RATINGS, RATING_LABEL, preview } from "../lib/srs";

const TITLE = { flip: "Lật thẻ", quiz: "Trắc nghiệm", fill: "Điền từ" };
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
  const { session, saved, finishSession } = useStore();
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const started = useRef(false);

  const cards = useMemo(() => (session ? session.ids.map((id) => saved.find((x) => x.id === id)).filter(Boolean) : []), [session, saved]);

  useEffect(() => {
    if (!started.current && (!session || cards.length === 0)) navigation.navigate("Flashcards");
    else started.current = true;
  }, [session, cards.length, navigation]);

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
      go("/flashcards/result");
    }
  };
  // a = "again" | "hard" | "good" | "easy" (flip card), or true / false (quiz, fill-in: good / again)
  const answer = (a) => {
    const next = { ...answers, [card.id]: a };
    setAnswers(next);
    advance(next);
  };
  // skipping leaves the card's schedule as it was (it stays due)
  const skip = () => {
    const next = { ...answers };
    delete next[card.id];
    setAnswers(next);
    advance(next);
  };

  const common = { card, onAnswer: answer, onSkip: skip, onPrev: idx > 0 ? () => setIdx(idx - 1) : undefined };

  return (
    <View style={{ flex: 1 }}>
      <Header tag>{null}</Header>
      <SubBar title={t(TITLE[step])} count={`${idx + 1}/${cards.length}`} onBack={() => go("/flashcards")} />
      <Perf terra />
      <View style={[{ flex: 1, gap: 12, paddingHorizontal: 16, paddingBottom: 14, paddingTop: 16 }, step === "flip" && { backgroundColor: C.peach2 }]}>
        {step === "flip" && <FlipStep key={`${idx}-${card.id}`} {...common} />}
        {step === "quiz" && <QuizStep key={`${idx}-${card.id}`} {...common} all={saved} />}
        {step === "fill" && <FillStep key={`${idx}-${card.id}`} {...common} />}
      </View>
    </View>
  );
}

const Mascot = ({ w = 46 }) => <Image source={IMG.mascotPeek} style={{ width: w, height: w / RATIO.mascotPeek }} resizeMode="contain" />;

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

function FlipStep({ card, onAnswer, onSkip, onPrev }) {
  const { vw } = useVW();
  const [back, setBack] = useState(false);
  const rot = useRef(new Animated.Value(0)).current;
  // flips both ways, as often as the learner likes
  const flip = () => {
    const to = back ? 0 : 1;
    setBack(!back);
    Animated.timing(rot, { toValue: to, duration: FLIP_MS, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }).start();
  };
  const big = card.text.length > 12;
  const frontSize = big ? clamp(30, vw(9), 44) : clamp(64, vw(23), 88);
  const backSize = big ? clamp(28, vw(8), 38) : clamp(52, vw(17), 66);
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
              <T f="dispB" tight style={{ textAlign: "center", fontSize: frontSize, lineHeight: frontSize * 1.1 }}>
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
                <T f="dispB" tight style={{ textAlign: "center", fontSize: backSize, lineHeight: backSize * 1.1 }}>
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
      {!back ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Mascot />
          <Btn v="out" style={{ flex: 1 }} disabled={!onPrev} onPress={onPrev}>
            {t("Thẻ trước")}
          </Btn>
          <Btn v="out" style={{ flex: 1 }} onPress={onSkip}>
            {t("Bỏ qua")}
          </Btn>
        </View>
      ) : (
        // Anki-style answer: how well it was remembered decides when the card comes back (shown under each label)
        <View accessibilityRole="radiogroup" accessibilityLabel={t("Bạn nhớ thẻ này thế nào?")} style={{ flexDirection: "row", gap: 6 }}>
          {RATINGS.map((r) => (
            <Press key={r} accessibilityLabel={`${t(RATING_LABEL[r])}, ${t("gặp lại sau {d}", { d: preview(card, r) })}`} onPress={() => onAnswer(r)} style={[s.rate, RATE_STYLE[r].box]}>
              <T f="dispSB" style={{ fontSize: 20, lineHeight: 26, color: RATE_STYLE[r].fg }}>
                {t(RATING_LABEL[r])}
              </T>
              <T f="sansSB" style={{ fontSize: 11.5, color: RATE_STYLE[r].fg, opacity: 0.85 }}>
                {preview(card, r)}
              </T>
            </Press>
          ))}
        </View>
      )}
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

  return (
    <Pop k={card.id} style={{ flex: 1 }}>
     <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, gap: 12 }}>
      <View style={{ marginTop: 12, flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
        <View style={s.quizWord}>
          <Holes style={{ left: 6, right: 6, top: 5, height: 5 }} />
          <Holes style={{ left: 6, right: 6, bottom: 5, height: 5 }} />
          <T f="dispB" style={{ color: C.cream, fontSize: long ? 26 : clamp(34, vw(11), 46), lineHeight: (long ? 26 : clamp(34, vw(11), 46)) * 1.2 }}>
            {card.text}
          </T>
        </View>
        <T f="dispB" style={{ fontSize: clamp(30, vw(9.6), 40), lineHeight: clamp(30, vw(9.6), 40) * 1.2 }}>
          {t("nghĩa là gì?")}
        </T>
      </View>

      <View style={{ marginTop: 8, gap: 10 }} accessibilityRole="radiogroup" accessibilityLabel={t("Các đáp án")}>
        {options.map((o, i) => {
          const picked = sel === i;
          const state = !checked ? (picked ? "pick" : "idle") : i === right ? "right" : picked ? "wrong" : "idle";
          const box = {
            idle: { borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper },
            pick: { borderWidth: 2.5, borderColor: C.plum, backgroundColor: "#f7e1df" },
            right: { borderWidth: 2.5, borderColor: C.ok, backgroundColor: C.ok100 },
            wrong: { borderWidth: 2.5, borderColor: C.bad, backgroundColor: C.bad100 },
          }[state];
          return (
            <Pressable key={o} accessibilityRole="radio" accessibilityState={{ checked: picked }} disabled={checked} onPress={() => setSel(i)} style={[s.option, box]}>
              {state === "idle" && <View style={s.dot} />}
              {state === "pick" && (
                <View style={[s.mark, { backgroundColor: C.plum }]}>
                  <Check size={16} color={C.cream} />
                </View>
              )}
              {state === "right" && (
                <View style={[s.mark, { backgroundColor: C.ok }]}>
                  <Check size={16} color="#fff" />
                </View>
              )}
              {state === "wrong" && (
                <View style={[s.mark, { backgroundColor: C.bad }]}>
                  <X size={16} color="#fff" />
                </View>
              )}
              <T f={picked || state === "right" ? "sansSB" : "sansM"} style={{ flex: 1, fontSize: 20 }}>
                {o}
              </T>
            </Pressable>
          );
        })}
      </View>

      <View style={{ flex: 1, minHeight: 8 }} />
      <T f="sansSB" accessibilityRole="text" style={{ marginBottom: -4, textAlign: "center", fontSize: 14, color: ok ? C.ok : C.bad, opacity: checked ? 1 : 0 }}>
        {checked ? (ok ? t("Chính xác!") : t("Chưa đúng — đáp án: {answer}", { answer: card.vi })) : "."}
        {checked && <T f="sans" style={{ fontSize: 12.5, color: C.plumMute }}>{`\n${t("Gặp lại sau {d}", { d: preview(card, rating) })}`}</T>}
      </T>
      <Btn block style={{ height: 56 }} textStyle={{ fontSize: 26 }} disabled={sel === null} onPress={() => (checked ? onAnswer(rating) : setChecked(true))}>
        {checked ? t("Tiếp tục") : t("Kiểm tra")}
      </Btn>
     </ScrollView>
    </Pop>
  );
}

/* ---------- MH-12 ---------- */
function FillStep({ card, onAnswer }) {
  const { vw, vh } = useVW();
  const [val, setVal] = useState("");
  const [checked, setChecked] = useState(false);
  const at = card.sentence.toLowerCase().indexOf(card.text.toLowerCase());
  const ok = val.trim().toLowerCase() === card.text.toLowerCase();
  const submit = () => (checked ? onAnswer(ok) : val.trim() && setChecked(true));
  const fs = clamp(24, vw(7.4), 34);
  const blank = "_".repeat(Math.max(3, card.text.length));

  return (
    <Pop k={card.id} style={{ flex: 1, gap: 12 }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 12 }} keyboardShouldPersistTaps="handled">
        <View>
          <Film variant="v" source={card.thumb} imgH={clamp(96, vh(17), 128)} />
          <Press accessibilityLabel={t("Nghe cả câu")} onPress={() => speak(card.sentence)} style={s.listen}>
            <Volume2 size={20} color={C.cream} />
          </Press>
        </View>
        <T f="dispB" style={{ marginTop: 18, textAlign: "center", fontSize: fs, lineHeight: fs * 1.2 }}>
          “ {card.sentence.slice(0, at)}
          <T f="dispB" style={{ fontSize: fs, color: checked ? (ok ? C.ok : C.bad) : C.plum, textDecorationLine: checked ? "underline" : "none" }}>
            {checked ? (ok ? card.text : val.trim() || blank) : blank}
          </T>
          {card.sentence.slice(at + card.text.length)} ”
        </T>
        <T f="quote" style={{ marginTop: -4, textAlign: "center", fontSize: 17, color: C.plum2 }}>
          {card.sentenceVi}
        </T>

        <View style={[s.fill, !checked ? { borderWidth: 1.5, borderColor: C.plum } : { borderWidth: 2, borderColor: ok ? C.ok : C.bad }]}>
          <TextInput
            autoFocus
            value={val}
            onChangeText={setVal}
            onSubmitEditing={submit}
            editable={!checked}
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            placeholder={t("Nhập từ còn thiếu")}
            placeholderTextColor={C.plumMute}
            accessibilityLabel={t("Từ còn thiếu")}
            returnKeyType="done"
            blurOnSubmit={false}
            style={{ flex: 1, minWidth: 0, fontSize: val ? 24 : 16, fontFamily: F.sansM, color: C.plum, paddingVertical: 0, ...(Platform.OS === "web" ? { outlineStyle: "none" } : null) }}
          />
          {!!val && !checked && (
            <Press accessibilityLabel={t("Xoá")} onPress={() => setVal("")}>
              <CircleX size={22} color={C.plumMute} />
            </Press>
          )}
        </View>
        {checked && (
          <T f="sansSB" style={{ textAlign: "center", fontSize: 14, color: ok ? C.ok : C.bad }}>
            {ok ? t("Chính xác!") : t("Chưa đúng — đáp án: {answer}", { answer: card.text })}
            <T f="sans" style={{ fontSize: 12.5, color: C.plumMute }}>{`\n${t("Gặp lại sau {d}", { d: preview(card, ok ? "good" : "again") })}`}</T>
          </T>
        )}
      </ScrollView>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Mascot w={66} />
        <Btn style={{ flex: 1, height: 52 }} textStyle={{ fontSize: 26 }} disabled={!val.trim()} onPress={submit}>
          {checked ? t("Tiếp tục") : t("Kiểm tra")}
        </Btn>
      </View>
    </Pop>
  );
}

// answer buttons: Quên reads as a miss, Nhớ is the main action, Dễ reads as a win
const RATE_STYLE = {
  again: { box: { backgroundColor: C.bad100, borderWidth: 1.5, borderColor: C.bad }, fg: C.bad },
  hard: { box: { backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.plum }, fg: C.plum },
  good: { box: { backgroundColor: C.terra }, fg: C.cream },
  easy: { box: { backgroundColor: C.ok100, borderWidth: 1.5, borderColor: C.ok }, fg: C.ok },
};

const s = StyleSheet.create({
  rate: { flex: 1, height: 58, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  cardShadow: { shadowColor: "#3a1b28", shadowOpacity: 0.18, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  card: { flex: 1, borderRadius: 6, backgroundColor: C.paper },
  quizWord: { maxWidth: "100%", transform: [{ rotate: "-3deg" }], borderRadius: 4, backgroundColor: C.terra, paddingHorizontal: 14, paddingVertical: 16 },
  option: { height: 58, flexDirection: "row", alignItems: "center", gap: 14, borderRadius: 14, paddingHorizontal: 16 },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.plumMute, backgroundColor: C.paper },
  mark: { width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  listen: { position: "absolute", bottom: -23, left: "50%", marginLeft: -25, width: 50, height: 50, borderRadius: 25, backgroundColor: C.terra, alignItems: "center", justifyContent: "center", borderWidth: 3, borderColor: C.cream },
  fill: { height: 54, flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 10, backgroundColor: C.paper, paddingHorizontal: 14 },
});
