import { useState } from "react";
import { Image, ScrollView, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { NAV_ICON } from "../components/icons";
import { C, IMG, RATIO } from "../theme";
import { Body, Btn, Film, FilterChip, Header, HelpBtn, Holes, Press, SearchField, T, TChip, clamp, useVW } from "../components/ui";
import LoginPrompt from "../components/LoginPrompt";
import { POS_FILTERS, posOf } from "../lib/data";
import { thumbAt } from "../lib/videos";
import { useStore } from "../lib/store";
import { useGo } from "../lib/nav";
import { t } from "../lib/i18n";

const TABS = [
  { id: "all", label: "Tất cả", flex: 1.2 },
  { id: "word", label: "Từ", flex: 1 },
  { id: "phrase", label: "Cụm từ", flex: 1.2 },
  { id: "sentence", label: "Câu", flex: 1 },
];
const CHIP = { word: "Từ", phrase: "Cụm từ", sentence: "Câu" };

/** Lower case, no accents, one character for each one of `str`, so a position found here is the same in the original. */
const fold = (str) => [...str.normalize("NFC")].map((c) => ({ "đ": "d", "’": "'" })[c.toLowerCase()] ?? c.normalize("NFD")[0].toLowerCase()).join("");
/** Where `term` (folded) starts a word of `text`, or -1: "out" is in "sold out", "teak" is not in "steak". */
const findWord = (text, term) => {
  if (!term) return -1;
  const s = fold(text);
  for (let i = s.indexOf(term); i >= 0; i = s.indexOf(term, i + 1)) if (i === 0 || !/[a-z0-9']/.test(s[i - 1])) return i;
  return -1;
};
/** `text` with the searched part on a peach background. */
const Hit = ({ text, term, f, size }) => {
  const s = text.normalize("NFC");
  const at = findWord(s, term);
  if (at < 0) return s;
  return (
    <>
      {s.slice(0, at)}
      <T f={f} style={{ fontSize: size, backgroundColor: C.peach }}>
        {s.slice(at, at + term.length)}
      </T>
      {s.slice(at + term.length)}
    </>
  );
};

export default function NotebookScreen() {
  const go = useGo();
  const { vw } = useVW();
  const { user, saved, unsave } = useStore();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("all");
  // word-class filter: only under "Từ" and "Cụm từ" (a whole sentence has no word class, and "Tất cả" mixes kinds)
  const [pos, setPos] = useState("all");
  const pickTab = (id) => {
    setTab(id);
    setPos("all");
  };

  if (!user) return <LoginPrompt guide title={t("Sổ từ của bạn")} body={t("Đăng nhập để lưu từ, cụm từ và câu bạn gặp khi xem video.")} />;

  const term = fold(q).trim();
  const byPos = tab === "word" || tab === "phrase";
  const inTab = saved.filter((x) => tab === "all" || x.kind === tab);
  // offer only the classes this tab actually has, with how many of each
  const posCounts = byPos ? POS_FILTERS.map((p) => [p, inTab.filter((x) => posOf(x) === p).length]).filter(([, n]) => n > 0) : [];
  // The search looks at the item itself, never at the sentence it was saved from: "steak" must not bring up "I'd like"
  // because of "I'd like an eight-ounce steak". Saved sentences are searched under "Câu"; "Tất cả" only says how many.
  const shown = inTab.filter((x) => !byPos || pos === "all" || posOf(x) === pos);
  const pool = term && tab === "all" ? shown.filter((x) => x.kind !== "sentence") : shown;
  const byText = pool.filter((x) => findWord(x.text, term) >= 0);
  // nothing in English: the learner may have typed the meaning
  const list = (!term ? shown : byText.length ? byText : pool.filter((x) => findWord(x.vi, term) >= 0)).sort((a, b) => b.savedAt - a.savedAt);
  const inSentences = term && tab === "all" ? saved.filter((x) => x.kind === "sentence" && findWord(x.text, term) >= 0).length : 0;
  const reelsW = clamp(100, vw(34), 146);
  const title = clamp(40, vw(14), 54);

  return (
    <View style={{ flex: 1 }}>
      <Header>
        <HelpBtn />
      </Header>
      <Body contentStyle={{ paddingTop: 14 }}>
        <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <T f="dispB" style={{ fontSize: title, lineHeight: title * 1.08 }}>
              {t("SỔ TỪ")}
            </T>
            <T style={{ fontSize: 14, color: C.plum2 }}>{t("Bộ sưu tập từ vựng cá nhân của bạn.")}</T>
          </View>
          <Image source={IMG.reels} style={{ marginBottom: 6, width: reelsW, height: reelsW / RATIO.reels }} resizeMode="contain" />
        </View>
        <SearchField value={q} onChange={setQ} placeholder={t("Tìm từ, cụm từ, câu…")} />

        <View accessibilityRole="tablist" accessibilityLabel={t("Loại mục")} style={{ borderRadius: 4, backgroundColor: C.plum, paddingHorizontal: 4, paddingVertical: 14 }}>
          <Holes style={{ left: 8, right: 8, top: 4, height: 6 }} />
          <Holes style={{ left: 8, right: 8, bottom: 4, height: 6 }} />
          <View style={{ flexDirection: "row", gap: 2 }}>
            {TABS.map((tb) => {
              const on = tab === tb.id;
              return (
                <Press key={tb.id} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => pickTab(tb.id)} style={{ flex: tb.flex, paddingVertical: 7, alignItems: "center", backgroundColor: on ? C.terra : C.cream }}>
                  <T f="dispSB" style={{ fontSize: 18, color: on ? C.cream : C.plum }}>
                    {t(tb.label)}
                  </T>
                </Press>
              );
            })}
          </View>
        </View>

        {posCounts.length > 0 && (
          // flexGrow 0: a ScrollView grows by default and would push the list to the bottom of the page
          <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityRole="radiogroup" accessibilityLabel={t("Lọc theo loại từ")} style={{ flexGrow: 0, marginHorizontal: -16, marginTop: -4 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
            {[["all", inTab.length], ...posCounts].map(([p, n]) => (
              <FilterChip key={p} label={p === "all" ? t("Tất cả") : t(p)} count={n} on={pos === p} onPress={() => setPos(p)} />
            ))}
          </ScrollView>
        )}

        {inSentences > 0 && (
          <Press onPress={() => pickTab("sentence")} hitSlop={6} style={{ alignSelf: "flex-start" }}>
            <T f="sansSB" style={{ fontSize: 14, color: C.terra }}>
              {t("Xem {n} câu đã lưu có “{q}” ›", { n: inSentences, q: q.trim() })}
            </T>
          </Press>
        )}

        {list.length === 0 ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 32 }}>
            <Image source={IMG.mascotPeek} style={{ width: 64, height: 64 / RATIO.mascotPeek, marginBottom: 8 }} resizeMode="contain" />
            <T f="dispSB" style={{ fontSize: 20 }}>
              {saved.length ? t("Không tìm thấy mục nào") : t("Sổ từ đang trống")}
            </T>
            <T style={{ fontSize: 14, color: C.plumMute }}>{saved.length ? t("Thử từ khoá khác nhé.") : t("Chạm vào từ trong phụ đề để lưu vào đây.")}</T>
            {!saved.length && (
              <Btn style={{ marginTop: 16, paddingHorizontal: 24 }} onPress={() => go("/explore")}>
                {t("Khám phá video")}
              </Btn>
            )}
          </View>
        ) : (
          <View>
            {list.map((x, i) => (
              <View key={x.id} style={[{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8 }, i < list.length - 1 && { borderBottomWidth: 1, borderBottomColor: C.line }]}>
                <Press noFeedback onPress={() => go(`/notebook/${encodeURIComponent(x.id)}`)} style={({ pressed }) => [{ flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 12 }, pressed && { opacity: 0.85 }]}>
                  <Film variant="v" source={thumbAt(x.videoId, x.time)} imgH={52} pad={{ paddingVertical: 4, paddingHorizontal: 16 }} style={{ width: 116 }} />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    {/* while searching, a sentence shows in full so the word found is never cut off */}
                    <T f="dispSB" numberOfLines={term && x.kind === "sentence" ? 3 : 1} style={{ fontSize: x.kind === "sentence" ? 21 : 23, lineHeight: (x.kind === "sentence" ? 21 : 23) * 1.2 }}>
                      <Hit text={x.text} term={term} f="dispSB" size={x.kind === "sentence" ? 21 : 23} />
                    </T>
                    {/* the word and its meaning come first; tags after (the review schedule lives on the item's page) */}
                    <T f="sansM" numberOfLines={1} style={{ fontSize: 15, lineHeight: 20, color: C.plum2 }}>
                      <Hit text={x.vi} term={byText.length ? "" : term} f="sansM" size={15} />
                    </T>
                    <View style={{ marginTop: 5, flexDirection: "row", alignItems: "center", gap: 6 }}>
                      <TChip>{t(CHIP[x.kind])}</TChip>
                      {posOf(x) && posOf(x) !== "Từ vựng" && <TChip style={{ backgroundColor: C.apricot }}>{t(posOf(x))}</TChip>}
                    </View>
                  </View>
                </Press>
                <Press accessibilityLabel={t("Bỏ lưu {text}", { text: x.text })} onPress={() => unsave(x.id)} style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }}>
                  <SvgXml xml={NAV_ICON.save.on} width={28} height={28} />
                </Press>
              </View>
            ))}
          </View>
        )}
      </Body>
    </View>
  );
}
