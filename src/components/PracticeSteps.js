/**
 * Listening / speaking practice on a card's sentence, built on the one-line video clip (Clip):
 * - DictateStep (Nghe chép): play the line, type what you hear, every word is marked right / wrong
 * - ShadowStep (Nhại theo): play the line, record yourself saying it, play both back and judge how close it was
 * Both end in a rating that moves the card's review schedule like any other review.
 */
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Animated, Platform, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { Eye, Mic, Play, RotateCcw, Square } from "lucide-react-native";
import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus, useAudioRecorder, useAudioRecorderState } from "expo-audio";
import { C, F } from "../theme";
import { Btn, Pop, Press, T } from "./ui";
import Clip from "./Clip";
import RateButtons from "./RateButtons";
import { IntonationGuide, IntonationReport } from "./Intonation";
import { t } from "../lib/i18n";

/* ---------------- grading ---------------- */
/** compare form of a word: lowercase, curly apostrophes straightened, punctuation dropped ("I'd," → "i'd") */
const norm = (w) =>
  w
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9']/g, "")
    .replace(/^'+|'+$/g, "");

/**
 * Word-by-word grade of `typed` against `target`: the longest common run of words in order (LCS), so one missing
 * or extra word doesn't knock every later word out of line.
 * → { target: [{ w, ok }], typed: [{ w, ok }], score: right / target words }
 */
export function grade(target, typed) {
  const A = target.split(/\s+/).filter((w) => norm(w));
  const B = typed.split(/\s+/).filter((w) => norm(w));
  const a = A.map(norm);
  const b = B.map(norm);
  const L = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const okA = Array(a.length).fill(false);
  const okB = Array(b.length).fill(false);
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (a[i] === b[j]) {
      okA[i] = okB[j] = true;
      i++;
      j++;
    } else if (L[i + 1][j] >= L[i][j + 1]) i++;
    else j++;
  }
  return { target: A.map((w, i) => ({ w, ok: okA[i] })), typed: B.map((w, j) => ({ w, ok: okB[j] })), score: a.length ? okA.filter(Boolean).length / a.length : 0 };
}
/** all words right = Nhớ; anything less = Khó: writing down a whole heard line is hard, a miss doesn't mean the word is forgotten */
const dictRating = (score) => (score >= 1 ? "good" : "hard");

/** Sentence with each word on its own: right words plain, wrong ones in red (missed words get a light red box). */
function Words({ words, size = 22, f = "dispB", strike }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 6, rowGap: 2 }}>
      {words.map(({ w, ok }, i) => (
        <View key={i} style={!ok && !strike ? { borderRadius: 4, backgroundColor: C.bad100, paddingHorizontal: 3 } : null}>
          <T f={f} style={{ fontSize: size, lineHeight: size * 1.4, color: ok ? C.ok : C.bad, textDecorationLine: !ok && strike ? "line-through" : "none" }}>
            {w}
          </T>
        </View>
      ))}
    </View>
  );
}

/* ---------------- Nghe chép ---------------- */
export function DictateStep({ card, onAnswer, onSkip }) {
  const [val, setVal] = useState("");
  const [hint, setHint] = useState(false);
  const [res, setRes] = useState(null);
  const check = () => val.trim() && setRes(grade(card.sentence, val));
  const rating = res && dictRating(res.score);
  const right = res ? res.target.filter((x) => x.ok).length : 0;

  return (
    <Pop k={card.id} style={{ flex: 1, gap: 12 }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 12 }} keyboardShouldPersistTaps="handled">
        <Clip videoId={card.videoId} start={card.time} thumb={card.thumb} autoPlay />
        <T f="dispB" style={{ textAlign: "center", fontSize: 24, lineHeight: 34 }}>
          {t("Nghe và gõ lại cả câu")}
        </T>

        {!res ? (
          <>
            <View style={s.input}>
              <TextInput
                value={val}
                onChangeText={setVal}
                multiline
                autoCapitalize="none"
                autoCorrect={false}
                spellCheck={false}
                placeholder={t("Gõ những gì bạn nghe được…")}
                placeholderTextColor={C.plumMute}
                accessibilityLabel={t("Câu bạn nghe được")}
                style={{ minHeight: 76, fontSize: 18, lineHeight: 26, fontFamily: F.sansM, color: C.plum, textAlignVertical: "top", padding: 0, ...(Platform.OS === "web" ? { outlineStyle: "none" } : null) }}
              />
            </View>
            {/* the Vietnamese line, for when the learner is stuck (it gives the meaning, not the English words) */}
            {hint ? (
              <T f="quote" style={{ textAlign: "center", fontSize: 16, color: C.plum2 }}>
                {card.sentenceVi}
              </T>
            ) : (
              <Press onPress={() => setHint(true)} style={{ alignSelf: "center", flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 4 }}>
                <Eye size={16} color={C.terra} />
                <T f="sansSB" style={{ fontSize: 14, color: C.terra }}>
                  {t("Gợi ý: xem nghĩa tiếng Việt")}
                </T>
              </Press>
            )}
          </>
        ) : (
          // result: score on top, then the original line (with its meaning) and what was typed, each under a small label
          <View style={[s.result, { borderColor: rating === "good" ? C.ok : C.plum }]}>
            <T f="dispSB" style={{ fontSize: 19, lineHeight: 26, color: rating === "good" ? C.ok : C.terra }}>
              {rating === "good" ? t("Chính xác cả câu!") : t("Đúng {a}/{b} từ", { a: right, b: res.target.length })}
            </T>
            <View style={s.section}>
              <T f="sansSB" style={s.label}>{t("Câu gốc")}</T>
              <Words words={res.target} size={20} />
              <T f="quote" style={{ fontSize: 15, lineHeight: 21, color: C.plum2 }}>
                {card.sentenceVi}
              </T>
            </View>
            {rating !== "good" && (
              <View style={s.section}>
                <T f="sansSB" style={s.label}>{t("Bạn gõ")}</T>
                <Words words={res.typed} size={16} f="sansM" strike />
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {!res ? (
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Btn v="out" style={{ flex: 1, minHeight: 54 }} onPress={onSkip}>
            {t("Bỏ qua")}
          </Btn>
          <Btn style={{ flex: 1.4, minHeight: 54 }} textStyle={{ fontSize: 24 }} disabled={!val.trim()} onPress={check}>
            {t("Kiểm tra")}
          </Btn>
        </View>
      ) : (
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Btn v="out" style={{ flex: 1, minHeight: 54 }} onPress={() => setRes(null)}>
            <RotateCcw size={18} color={C.plum} />
            {t("Sửa lại")}
          </Btn>
          <Btn style={{ flex: 1.4, minHeight: 54 }} textStyle={{ fontSize: 24 }} onPress={() => onAnswer(rating)}>
            {t("Tiếp tục")}
          </Btn>
        </View>
      )}
    </Pop>
  );
}

/* ---------------- Nhại theo ---------------- */
const SHADOW_LABEL = { again: "Chưa giống", hard: "Tạm được", good: "Giống rồi" };

const mmss = (ms) => {
  const s = Math.max(0, Math.round((ms || 0) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export function ShadowStep({ card, onAnswer, onSkip }) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const rec = useAudioRecorderState(recorder, 200);
  const player = useAudioPlayer(null);
  const ps = useAudioPlayerStatus(player);
  const [uri, setUri] = useState(null);
  const [denied, setDenied] = useState(false);
  const [report, setReport] = useState(false); // demo voice analysis shown (after a recording, or the sample one)
  const [analyzing, setAnalyzing] = useState(false);
  const recording = rec.isRecording;
  // demo: a short "analysing" beat, then the made-up report
  const analyze = () => {
    setReport(false);
    setAnalyzing(true);
    setTimeout(() => {
      setAnalyzing(false);
      setReport(true);
    }, 900);
  };

  // a slow pulse around the mic while it records
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!recording) return;
    const loop = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 1100, useNativeDriver: true }));
    pulse.setValue(0);
    loop.start();
    return () => loop.stop();
  }, [recording, pulse]);

  // never leave the mic open behind the next card
  useEffect(
    () => () => {
      if (recorder.isRecording) recorder.stop().catch(() => {});
    },
    [recorder],
  );

  const start = async () => {
    const perm = await requestRecordingPermissionsAsync();
    if (!perm.granted) {
      setDenied(true);
      return;
    }
    setDenied(false);
    setReport(false);
    player.pause();
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
  };
  const stop = async () => {
    await recorder.stop();
    // back to normal playback (on iOS a recording session plays through the quiet earpiece)
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    setUri(recorder.uri);
    if (recorder.uri) player.replace({ uri: recorder.uri });
    analyze();
  };
  const playMine = () => {
    if (ps.playing) return player.pause();
    player.seekTo(0);
    player.play();
  };

  return (
    <Pop k={card.id} style={{ flex: 1, gap: 12 }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 12 }}>
        {/* the original; it pauses while the mic is on */}
        <Clip videoId={card.videoId} start={card.time} thumb={card.thumb} autoPlay active={!recording} slow />
        {/* the line with its intonation: where the voice goes up and down, which words are stressed */}
        <View style={{ gap: 4 }}>
          {!report && <IntonationGuide sentence={card.sentence} />}
          {report && (
            <T f="dispB" style={{ textAlign: "center", fontSize: 22, lineHeight: 30 }}>
              {card.sentence}
            </T>
          )}
          <T f="quote" style={{ textAlign: "center", fontSize: 15, color: C.plum2 }}>
            {card.sentenceVi}
          </T>
        </View>

        <View style={s.recCard}>
          <View style={{ alignItems: "center", justifyContent: "center", width: 96, height: 96 }}>
            {recording && (
              <Animated.View
                pointerEvents="none"
                style={[s.ring, { opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.45] }) }] }]}
              />
            )}
            <Press accessibilityLabel={recording ? t("Dừng ghi âm") : uri ? t("Ghi âm lại") : t("Ghi âm")} onPress={recording ? stop : start} style={[s.mic, recording && { backgroundColor: C.bad }]}>
              {recording ? <Square size={26} color={C.cream} fill={C.cream} /> : <Mic size={32} color={C.cream} />}
            </Press>
          </View>
          <T f="sansSB" style={{ fontSize: 14, color: recording ? C.bad : C.plum2 }}>
            {recording ? t("Đang ghi… {t} · chạm để dừng", { t: mmss(rec.durationMillis) }) : uri ? t("Chạm để ghi lại") : t("Nghe xong thì chạm để nói theo")}
          </T>
          {denied && (
            <>
              <T style={{ textAlign: "center", fontSize: 13, color: C.bad }}>
                {t("Bobine chưa được dùng micro. Hãy cho phép trong cài đặt của máy, hoặc bỏ qua thẻ này.")}
              </T>
              {!report && !analyzing && (
                <Press onPress={analyze} style={{ paddingVertical: 4 }}>
                  <T f="sansSB" style={{ fontSize: 14, color: C.terra }}>
                    {t("Xem bản phân tích mẫu")}
                  </T>
                </Press>
              )}
            </>
          )}

          {uri && !recording && (
            // play yourself back right under the original, to compare
            <Press onPress={playMine} style={s.mine}>
              <View style={s.mineBtn}>{ps.playing ? <Square size={14} color={C.cream} fill={C.cream} /> : <Play size={16} color={C.cream} fill={C.cream} />}</View>
              <T f="sansSB" style={{ flex: 1, fontSize: 15 }}>
                {t("Giọng của bạn")}
              </T>
              <T f="disp" style={{ fontSize: 14, color: C.plumMute }}>
                {`${mmss((ps.currentTime || 0) * 1000)} / ${mmss((ps.duration || 0) * 1000)}`}
              </T>
            </Press>
          )}
        </View>

        {analyzing && (
          <View style={[s.recCard, { flexDirection: "row", justifyContent: "center", gap: 10, paddingVertical: 18 }]}>
            <ActivityIndicator color={C.terra} />
            <T f="sansSB" style={{ fontSize: 14, color: C.plum2 }}>
              {t("Đang so giọng của bạn với bản gốc…")}
            </T>
          </View>
        )}
        {report && !recording && <IntonationReport sentence={card.sentence} />}
      </ScrollView>

      {(uri || report) && !recording && !analyzing ? (
        <RateButtons card={card} onAnswer={onAnswer} ratings={["again", "hard", "good"]} labels={SHADOW_LABEL} title="Bạn nói giống bản gốc đến đâu?" />
      ) : (
        <Btn v="out" block style={{ minHeight: 50 }} onPress={onSkip}>
          {t("Bỏ qua")}
        </Btn>
      )}
    </Pop>
  );
}

const s = StyleSheet.create({
  input: { borderRadius: 12, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, paddingHorizontal: 14, paddingVertical: 12 },
  result: { borderRadius: 14, borderWidth: 2, backgroundColor: C.paper, paddingHorizontal: 16, paddingVertical: 12 },
  section: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.line, gap: 4 },
  label: { fontSize: 11.5, color: C.plumMute, textTransform: "uppercase" },
  recCard: { alignItems: "center", gap: 6, borderRadius: 14, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, paddingHorizontal: 14, paddingVertical: 12 },
  mic: { width: 76, height: 76, borderRadius: 38, alignItems: "center", justifyContent: "center", backgroundColor: C.terra, borderWidth: 3, borderColor: C.cream },
  ring: { position: "absolute", width: 76, height: 76, borderRadius: 38, backgroundColor: C.bad },
  mine: { marginTop: 4, alignSelf: "stretch", flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 12, backgroundColor: C.peach2, paddingHorizontal: 10, paddingVertical: 8 },
  mineBtn: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", backgroundColor: C.terra },
});
