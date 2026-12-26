/**
 * Intonation demo for "Nhại theo" (shadowing). UI only: the numbers are made up from the sentence itself
 * (same sentence → same result), no real speech analysis.
 *
 * How apps like ELSA / Speechling show it, and what this copies:
 * - a pitch line drawn over the words (where the voice goes up and down), stressed words marked with a dot,
 *   and an arrow at the end (↗ yes/no question, ↘ statement / wh-question)
 * - after recording: the learner's line on top of the original one, a score per word (coloured bar under it),
 *   an overall score with Phát âm / Ngữ điệu / Trôi chảy, and a tip for the weakest word with a "listen" button.
 */
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { ArrowDownRight, ArrowUpRight, Volume2 } from "lucide-react-native";
import { C } from "../theme";
import { Press, T } from "./ui";
import { speak } from "../lib/speech";
import { t } from "../lib/i18n";

/* ---------------- fake prosody model ---------------- */
const STOP = new Set("a an the i you he she we they it to of for on in at by is are am was were be been can could do does did will would shall should may might must have has had this that these those your my our his her their me us him them and or but so with from as if not no please".split(" "));
const AUX = new Set("can could do does did is are am was were will would shall should may have has".split(" "));
const clean = (w) => w.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9']/g, "");
/** small stable hash → 0..1, so the same word in the same place always gets the same "measurement" */
const rnd = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h >>> 0) % 1000) / 1000;
};
const clamp01 = (x) => Math.max(0.04, Math.min(0.96, x));

export function prosody(sentence) {
  const raw = sentence.split(/\s+/).filter((w) => clean(w));
  const n = raw.length;
  const first = clean(raw[0] ?? "");
  const rising = /\?\s*$/.test(sentence) && AUX.has(first); // yes/no question goes up at the end
  const words = raw.map((w, i) => {
    const c = clean(w);
    const stress = (!STOP.has(c) && c.length > 2) || (i === n - 1 && c === "please");
    let pitch = 0.55 - (0.25 * i) / Math.max(1, n - 1) + (stress ? 0.28 : 0);
    if (i === n - 1) pitch = rising ? 0.92 : Math.min(pitch, 0.22);
    pitch = clamp01(pitch);
    // the learner: close on small words, flatter on stressed ones (the usual mistake), and often flat at the end
    const r = rnd(`${c}:${i}`);
    let mine = pitch + (r - 0.5) * 0.24;
    if (stress) mine -= 0.12 + r * 0.14;
    if (i === n - 1 && rising) mine -= 0.3 * r + 0.1;
    mine = clamp01(mine);
    const score = Math.round(Math.max(42, Math.min(98, 100 - Math.abs(mine - pitch) * 150 - (stress ? 4 : 0))));
    return { w, c, stress, pitch, mine, score };
  });
  const avg = (f) => Math.round(words.reduce((a, x) => a + f(x), 0) / Math.max(1, n));
  const intonation = avg((x) => x.score);
  const pron = Math.min(97, Math.round(intonation * 0.6 + 34 + rnd(sentence) * 6));
  const fluency = Math.min(96, Math.round(70 + rnd(`${sentence}!`) * 24));
  const overall = Math.round((pron + intonation + fluency) / 3);
  const worst = words.reduce((wi, x, i) => (x.score < words[wi].score ? i : wi), 0);
  return { words, rising, scores: { overall, pron, intonation, fluency }, worst };
}

export const scoreColor = (v) => (v >= 85 ? C.ok : v >= 65 ? C.apricot : C.bad);

/** what to tell the learner about one word */
export function tipFor(word, i, p) {
  const last = i === p.words.length - 1;
  if (word.score >= 85) return t("Tốt! Cao độ khớp với bản gốc.");
  if (last && p.rising) return t("Câu hỏi Có/Không: cuối câu lên giọng ↗, bạn đang xuống giọng.");
  if (word.stress && word.mine < word.pitch) return t("Từ này cần nhấn mạnh: bản gốc lên cao ở đây, giọng bạn hơi đều.");
  if (word.mine > word.pitch) return t("Bạn lên giọng hơi cao ở từ này, đọc nhẹ xuống một chút.");
  return t("Cao độ chưa khớp lắm, nghe lại rồi nói theo nhé.");
}

/* ---------------- pitch chart ---------------- */
const CH = 64; // chart height above the words
const y = (p) => 8 + (1 - p) * (CH - 16);
/** smooth line through the points (Catmull-Rom → cubic Bézier) */
function smooth(pts) {
  if (pts.length < 2) return "";
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    d += ` C ${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6}, ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}

/**
 * The sentence on one line with its pitch line above. `mine`: also draw the learner's line and score each word.
 * Words can be tapped when `onSel` is given.
 */
export function PitchChart({ p, mine = false, sel, onSel }) {
  const [box, setBox] = useState({}); // word index → { x, w } inside the row
  const [rowW, setRowW] = useState(0);
  // shrink the words when the line is wider than the screen, so the last word and the arrow are never cut off
  const [viewW, setViewW] = useState(0);
  const [fs, setFs] = useState(19);
  const fitRow = (w) => setRowW(w);
  useEffect(() => {
    if (fs === 19 && viewW && rowW > viewW) setFs(Math.max(13, Math.floor((19 * viewW) / rowW)));
  }, [viewW, rowW, fs]);
  const ready = Object.keys(box).length === p.words.length;
  const pts = (key) => p.words.map((x, i) => [box[i].x + box[i].w / 2, y(x[key])]);

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} onLayout={(e) => setViewW(e.nativeEvent.layout.width)} contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}>
      <View style={{ paddingTop: CH }}>
        {ready && (
          <Svg pointerEvents="none" width={rowW} height={CH} style={{ position: "absolute", left: 0, top: 0 }}>
            <Path d={smooth(pts("pitch"))} stroke={C.plum} strokeWidth={3} fill="none" strokeLinecap="round" />
            {mine && <Path d={smooth(pts("mine"))} stroke={C.terra} strokeWidth={2.5} strokeDasharray="6 5" fill="none" strokeLinecap="round" />}
            {p.words.map((x, i) =>
              x.stress ? <Circle key={i} cx={box[i].x + box[i].w / 2} cy={y(x.pitch)} r={5} fill={mine ? C.plum : C.terra} stroke={C.paper} strokeWidth={2} /> : null,
            )}
          </Svg>
        )}
        <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8 }} onLayout={(e) => fitRow(e.nativeEvent.layout.width)}>
          {p.words.map((x, i) => {
            const on = sel === i;
            return (
              <Press
                key={i}
                noFeedback
                disabled={!onSel}
                onPress={() => onSel?.(i)}
                onLayout={(e) => {
                  const { x: lx, width } = e.nativeEvent.layout;
                  setBox((b) => (b[i]?.x === lx && b[i]?.w === width ? b : { ...b, [i]: { x: lx, w: width } }));
                }}
                style={[{ alignItems: "center", paddingHorizontal: 3, borderRadius: 6 }, on && { backgroundColor: C.peach2 }]}
              >
                <T f={x.stress ? "dispB" : "dispSB"} style={{ fontSize: fs, lineHeight: Math.round(fs * 1.37), color: !mine && x.stress ? C.terra : C.plum }}>
                  {x.w}
                </T>
                {/* the word's score as a bar under it */}
                {mine && <View style={{ marginTop: 2, alignSelf: "stretch", height: 4, borderRadius: 2, backgroundColor: scoreColor(x.score) }} />}
              </Press>
            );
          })}
          <View style={{ paddingBottom: mine ? 8 : 4 }}>{p.rising ? <ArrowUpRight size={20} color={C.terra} strokeWidth={2.5} /> : <ArrowDownRight size={20} color={C.plum2} strokeWidth={2.5} />}</View>
        </View>
      </View>
    </ScrollView>
  );
}

/** before recording: how the line should sound */
export function IntonationGuide({ sentence }) {
  const p = prosody(sentence);
  return (
    <View style={{ gap: 6 }}>
      {/* explain first, then the picture */}
      <View style={s.note}>
        <T f="sansSB" style={s.label}>
          {t("Chú ý")}
        </T>
        <View style={{ flexDirection: "row", justifyContent: "center", flexWrap: "wrap", columnGap: 14, rowGap: 2 }}>
          <Legend dot={C.terra} label={t("nhấn mạnh")} />
          <Legend icon={p.rising ? <ArrowUpRight size={14} color={C.terra} strokeWidth={2.5} /> : <ArrowDownRight size={14} color={C.plum2} strokeWidth={2.5} />} label={p.rising ? t("cuối câu lên giọng") : t("cuối câu xuống giọng")} />
        </View>
      </View>
      <PitchChart p={p} />
    </View>
  );
}

function Legend({ dot, line, dashed, icon, label }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
      {dot && <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: dot }} />}
      {line && (
        <Svg width={20} height={6}>
          <Path d="M 1 3 L 19 3" stroke={line} strokeWidth={dashed ? 2.5 : 3} strokeDasharray={dashed ? "5 4" : undefined} strokeLinecap="round" />
        </Svg>
      )}
      {icon}
      <T style={{ fontSize: 12.5, color: C.plum2 }}>{label}</T>
    </View>
  );
}

/* ---------------- analysis ---------------- */
function Ring({ value, size = 76 }) {
  const r = size / 2 - 6;
  const len = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={C.cream2} strokeWidth={7} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={scoreColor(value)} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray={`${(len * value) / 100} ${len}`} />
      </Svg>
      <T f="dispB" style={{ fontSize: 26, lineHeight: 30 }}>
        {value}
      </T>
    </View>
  );
}

function Bar({ label, value }) {
  return (
    <View style={{ gap: 3 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <T f="sansM" style={{ fontSize: 13, color: C.plum2 }}>
          {label}
        </T>
        <T f="dispSB" style={{ fontSize: 14 }}>
          {value}
        </T>
      </View>
      <View style={{ height: 7, borderRadius: 4, backgroundColor: C.cream2, overflow: "hidden" }}>
        <View style={{ width: `${value}%`, height: "100%", borderRadius: 4, backgroundColor: scoreColor(value) }} />
      </View>
    </View>
  );
}

/** after recording: the learner's voice against the original */
export function IntonationReport({ sentence }) {
  const p = prosody(sentence);
  const [sel, setSel] = useState(p.worst);
  const word = p.words[sel];
  return (
    <View style={s.card}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <Ring value={p.scores.overall} />
        <View style={{ flex: 1, gap: 6 }}>
          <Bar label={t("Phát âm")} value={p.scores.pron} />
          <Bar label={t("Ngữ điệu")} value={p.scores.intonation} />
          <Bar label={t("Trôi chảy")} value={p.scores.fluency} />
        </View>
      </View>

      <View style={s.section}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <T f="sansSB" style={s.label}>
            {t("Lên xuống giọng")}
          </T>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <Legend line={C.plum} label={t("Bản gốc")} />
            <Legend line={C.terra} dashed label={t("Bạn")} />
          </View>
        </View>
        <PitchChart p={p} mine sel={sel} onSel={setSel} />
        <T style={{ textAlign: "center", fontSize: 12, color: C.plumMute }}>{t("Chạm vào một từ để xem nhận xét")}</T>
      </View>

      {/* the tip for the selected word (the weakest one first) */}
      <View style={s.tip}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <T f="dispB" style={{ fontSize: 20, lineHeight: 26 }}>
            {word.w.replace(/[^\w']/g, "")}
          </T>
          <View style={[s.pill, { backgroundColor: scoreColor(word.score) }]}>
            <T f="dispSB" style={{ fontSize: 13, color: word.score >= 65 && word.score < 85 ? C.plum : C.paper }}>
              {word.score}
            </T>
          </View>
          <View style={{ flex: 1 }} />
          <Press onPress={() => speak(word.w)} accessibilityLabel={t("Nghe từ này")} style={s.listen}>
            <Volume2 size={16} color={C.cream} />
            <T f="sansSB" style={{ fontSize: 13, color: C.cream }}>
              {t("Nghe mẫu")}
            </T>
          </Press>
        </View>
        <T style={{ fontSize: 14, lineHeight: 20, color: C.plum }}>{tipFor(word, sel, p)}</T>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: { gap: 12, borderRadius: 14, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, paddingHorizontal: 14, paddingVertical: 14 },
  section: { gap: 6, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.line },
  label: { fontSize: 11.5, color: C.plumMute, textTransform: "uppercase" },
  note: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, alignSelf: "center", borderRadius: 10, backgroundColor: C.peach2, paddingHorizontal: 12, paddingVertical: 6 },
  tip: { gap: 6, borderRadius: 12, backgroundColor: C.peach2, paddingHorizontal: 12, paddingVertical: 10 },
  pill: { height: 22, minWidth: 30, paddingHorizontal: 6, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  listen: { flexDirection: "row", alignItems: "center", gap: 5, height: 30, paddingHorizontal: 10, borderRadius: 15, backgroundColor: C.terra },
});
