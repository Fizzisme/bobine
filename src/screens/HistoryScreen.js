import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import { Bookmark, ChevronLeft, X } from "lucide-react-native";
import { C, IMG, RATIO } from "../theme";
import { Body, Btn, Dur, Header, Holes, IconBtn, Pop, Press, T, clamp, useVW } from "../components/ui";
import { VIDEOS } from "../lib/data";
import { fmtTime, useStore } from "../lib/store";
import { useBack, useGo } from "../lib/nav";
import { t } from "../lib/i18n";
import { DAY } from "../lib/srs";

const TABS = [
  { id: "recent", label: "Gần đây" },
  { id: "words", label: "Lưu nhiều từ" },
];

/** "vừa xong", "3 giờ trước", "2 ngày trước"… */
function ago(ts, now) {
  const m = Math.max(0, Math.round((now - ts) / 60000));
  if (m < 2) return t("vừa xong");
  if (m < 60) return t("{n} phút trước", { n: m });
  const h = Math.round(m / 60);
  if (h < 24) return t("{n} giờ trước", { n: h });
  return t("{n} ngày trước", { n: Math.round(h / 24) });
}

/** Watch history, YouTube-style: by time (grouped by day) or by how many words were saved from each video. */
export default function HistoryScreen() {
  const back = useBack();
  const go = useGo();
  const { vw } = useVW();
  const { watched = {}, saved, progress, now } = useStore();
  const [tab, setTab] = useState("recent");

  // words saved from a video: items saved from one of its lines, plus extra contexts kept from it
  const wordsFrom = (id) => saved.filter((x) => x.videoId === id || (x.contexts ?? []).some((c) => c.videoId === id));
  const list = VIDEOS.filter((v) => watched[v.id]).map((v) => ({ v, at: watched[v.id], words: wordsFrom(v.id) }));
  const recent = [...list].sort((a, b) => b.at - a.at);
  const byWords = [...list].sort((a, b) => b.words.length - a.words.length || b.at - a.at);
  const total = new Set(list.flatMap((x) => x.words.map((w) => w.id))).size;

  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const today = start.getTime();
  const groups = [
    { label: t("Hôm nay"), list: recent.filter((x) => x.at >= today) },
    { label: t("Hôm qua"), list: recent.filter((x) => x.at < today && x.at >= today - DAY) },
    { label: t("Tuần này"), list: recent.filter((x) => x.at < today - DAY && x.at >= today - 6 * DAY) },
    { label: t("Trước đó"), list: recent.filter((x) => x.at < today - 6 * DAY) },
  ].filter((g) => g.list.length);

  const title = clamp(40, vw(14), 54);
  return (
    <View style={{ flex: 1 }}>
      <Header
        left={
          <IconBtn accessibilityLabel={t("Quay lại")} onPress={back} style={{ marginLeft: -8, marginRight: -6 }}>
            <ChevronLeft size={24} color={C.plum} />
          </IconBtn>
        }
      >
        {null}
      </Header>

      <Body contentStyle={{ paddingTop: 14, gap: 12 }}>
        <View>
          <T f="dispB" style={{ fontSize: title, lineHeight: title * 1.08 }}>
            {t("ĐÃ XEM")}
          </T>
          <T style={{ fontSize: 14, color: C.plum2 }}>{t("{n} video · {w} từ đã lưu từ các video này", { n: list.length, w: total })}</T>
        </View>

        {/* film-strip tabs, like Sổ từ and Thông báo */}
        <View accessibilityRole="tablist" style={s.strip}>
          <Holes style={{ left: 8, right: 8, top: 4, height: 6 }} />
          <Holes style={{ left: 8, right: 8, bottom: 4, height: 6 }} />
          <View style={{ flexDirection: "row", gap: 2 }}>
            {TABS.map((tb) => {
              const on = tab === tb.id;
              return (
                <Press key={tb.id} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => setTab(tb.id)} style={[s.tab, { backgroundColor: on ? C.terra : C.cream }]}>
                  <T f="dispSB" style={{ fontSize: 18, color: on ? C.cream : C.plum }}>
                    {t(tb.label)}
                  </T>
                </Press>
              );
            })}
          </View>
        </View>

        {!list.length ? (
          <View style={{ alignItems: "center", paddingVertical: 40 }}>
            <Image source={IMG.mascotPeek} style={{ width: 64, height: 64 / RATIO.mascotPeek, marginBottom: 8 }} resizeMode="contain" />
            <T f="dispSB" style={{ fontSize: 20 }}>
              {t("Chưa xem video nào")}
            </T>
            <T style={{ fontSize: 14, color: C.plumMute, textAlign: "center" }}>{t("Video bạn xem sẽ hiện ở đây để xem tiếp cho tiện.")}</T>
            <Btn style={{ marginTop: 16, paddingHorizontal: 24 }} onPress={() => go("/explore")}>
              {t("Khám phá video")}
            </Btn>
          </View>
        ) : tab === "recent" ? (
          groups.map((g) => (
            <Pop key={`recent-${g.label}`} k={tab} style={{ gap: 10, marginTop: 4 }}>
              <T f="dispSB" style={{ fontSize: 20, lineHeight: 24 }}>
                {g.label}
              </T>
              {g.list.map((x) => (
                <Row key={x.v.id} x={x} meta={ago(x.at, now)} pct={pct(x.v, progress)} />
              ))}
            </Pop>
          ))
        ) : (
          <Pop k={tab} style={{ gap: 10, marginTop: 4 }}>
            <T style={{ fontSize: 13.5, color: C.plum2 }}>{t("Video bạn lưu nhiều từ nhất ở trên cùng.")}</T>
            {byWords.map((x, i) => (
              <Row key={x.v.id} x={x} rank={i + 1} max={byWords[0].words.length} meta={ago(x.at, now)} pct={pct(x.v, progress)} />
            ))}
          </Pop>
        )}
      </Body>
    </View>
  );
}

// how far into the video: a seeded history entry without a saved position counts as watched to the end
const pct = (v, progress) => (progress[v.id] === undefined ? 100 : Math.min(100, (progress[v.id] / v.duration) * 100));

/**
 * One watched video: film-strip thumbnail (with how far it was watched) + title, topic · when, and how many words
 * were saved from it. With `rank` (the "Lưu nhiều từ" tab) a big number sits on the left and a bar compares the
 * word count with the top video.
 */
function Row({ x, rank, max, meta, pct: p }) {
  const go = useGo();
  const { forgetWatched, rememberWatched, showToast } = useStore();
  const { v, words } = x;
  const n = words.length;
  return (
    <Press noFeedback onPress={() => go(`/watch/${v.id}`)} accessibilityLabel={`${v.title}, ${meta}, ${t("{n} từ đã lưu", { n })}`} style={({ pressed }) => [s.row, pressed && { opacity: 0.85 }]}>
      {rank !== undefined && (
        <T f="dispB" style={[s.rank, rank <= 3 && { color: C.terra }]}>
          {rank}
        </T>
      )}
      <View style={s.film}>
        <Holes style={{ left: 4, right: 4, top: 3, height: 4 }} />
        <Holes style={{ left: 4, right: 4, bottom: 3, height: 4 }} />
        <View style={s.thumb}>
          <Image source={{ uri: v.img }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          <Dur small style={{ bottom: 7 }}>
            {fmtTime(v.duration)}
          </Dur>
          <View style={s.track}>
            <View style={[s.fill, { width: `${p}%` }]} />
          </View>
        </View>
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
        <T f="dispSB" numberOfLines={2} style={{ fontSize: 17, lineHeight: 21 }}>
          {v.title}
        </T>
        <T numberOfLines={1} style={{ fontSize: 12.5, color: C.plumMute }}>
          {`${t(v.topic)} · ${meta}`}
        </T>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <View style={[s.words, n === 0 && { backgroundColor: C.cream2 }]}>
            <Bookmark size={12} color={n ? C.terra : C.plumMute} fill={n ? C.terra : "none"} />
            <T f="sansSB" style={{ fontSize: 12, color: n ? C.terra : C.plumMute }}>
              {n ? t("{n} từ đã lưu", { n }) : t("Chưa lưu từ nào")}
            </T>
          </View>
        </View>
        {/* ranking: how this video's word count compares with the top one */}
        {rank !== undefined && max > 0 && (
          <View style={s.bar}>
            <View style={{ width: `${(n / max) * 100}%`, height: "100%", borderRadius: 3, backgroundColor: rank <= 3 ? C.terra : C.plum2 }} />
          </View>
        )}
      </View>
      {rank === undefined && (
        <Press accessibilityLabel={t("Xoá khỏi lịch sử")} onPress={() => {
            forgetWatched(v.id);
            showToast(t("Đã xoá khỏi lịch sử"), () => rememberWatched(v.id, x.at));
          }} hitSlop={8} style={s.forget}>
          <X size={16} color={C.plumMute} />
        </Press>
      )}
    </Press>
  );
}

const s = StyleSheet.create({
  strip: { borderRadius: 4, backgroundColor: C.plum, paddingHorizontal: 4, paddingVertical: 14 },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 7 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 14, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, padding: 8 },
  rank: { width: 26, textAlign: "center", fontSize: 28, lineHeight: 34, color: C.plum2 },
  film: { width: 124, borderRadius: 4, backgroundColor: C.plum, paddingVertical: 10, paddingHorizontal: 4 },
  thumb: { aspectRatio: 16 / 9, borderRadius: 2, overflow: "hidden", backgroundColor: C.plum2 },
  track: { position: "absolute", left: 0, right: 0, bottom: 0, height: 3, backgroundColor: "rgba(254,242,226,0.45)" },
  fill: { height: "100%", backgroundColor: C.terra },
  words: { height: 22, flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 7, borderRadius: 5, backgroundColor: C.peach2 },
  bar: { marginTop: 2, height: 6, borderRadius: 3, backgroundColor: C.cream2, overflow: "hidden" },
  forget: { alignSelf: "flex-start", width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center" },
});
