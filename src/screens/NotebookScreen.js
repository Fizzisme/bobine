import { useState } from "react";
import { Image, View } from "react-native";
import { Bookmark, Search, Video } from "lucide-react-native";
import { C, IMG, RATIO } from "../theme";
import { Body, Film, Header, Holes, Press, SearchField, T, TChip, clamp, useVW } from "../components/ui";
import LoginPrompt from "../components/LoginPrompt";
import { normalize } from "../lib/data";
import { fmtSaved, useStore } from "../lib/store";
import { useGo } from "../lib/nav";
import { t } from "../lib/i18n";

const TABS = [
  { id: "all", label: "Tất cả", flex: 1.2 },
  { id: "word", label: "Từ", flex: 1 },
  { id: "phrase", label: "Cụm từ", flex: 1.2 },
  { id: "sentence", label: "Câu", flex: 1 },
];
const CHIP = { word: "Từ", phrase: "Cụm từ", sentence: "Câu" };

export default function NotebookScreen() {
  const go = useGo();
  const { vw } = useVW();
  const { user, saved, unsave } = useStore();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("all");

  if (!user) return <LoginPrompt title={t("Sổ từ của bạn")} body={t("Đăng nhập để lưu từ, cụm từ và câu bạn gặp khi xem video.")} />;

  const term = normalize(q.replace(/\s+/g, ""));
  const list = saved
    .filter((x) => (tab === "all" || x.kind === tab) && (!term || normalize(`${x.text}${x.vi}${x.sentence}`.replace(/\s+/g, "")).includes(term)))
    .sort((a, b) => b.savedAt - a.savedAt);
  const reelsW = clamp(100, vw(34), 146);
  const title = clamp(40, vw(14), 54);

  return (
    <View style={{ flex: 1 }}>
      <Header>
        <Press onPress={() => go("/explore")} accessibilityLabel={t("Khám phá video")} style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }}>
          <Video size={24} color={C.plum} />
        </Press>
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
        <SearchField value={q} onChange={setQ} placeholder={t("Tìm từ, cụm từ, câu…")} icon={<Search size={18} color={C.plumMute} />} />

        <View accessibilityRole="tablist" accessibilityLabel={t("Loại mục")} style={{ borderRadius: 4, backgroundColor: C.plum, paddingHorizontal: 4, paddingVertical: 14 }}>
          <Holes style={{ left: 8, right: 8, top: 4, height: 6 }} />
          <Holes style={{ left: 8, right: 8, bottom: 4, height: 6 }} />
          <View style={{ flexDirection: "row", gap: 2 }}>
            {TABS.map((tb) => {
              const on = tab === tb.id;
              return (
                <Press key={tb.id} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => setTab(tb.id)} style={{ flex: tb.flex, paddingVertical: 7, alignItems: "center", backgroundColor: on ? C.terra : C.cream }}>
                  <T f="dispSB" style={{ fontSize: 18, color: on ? C.cream : C.plum }}>
                    {t(tb.label)}
                  </T>
                </Press>
              );
            })}
          </View>
        </View>

        {list.length === 0 ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 32 }}>
            <Image source={IMG.mascotPeek} style={{ width: 64, height: 64 / RATIO.mascotPeek, marginBottom: 8 }} resizeMode="contain" />
            <T f="dispSB" style={{ fontSize: 20 }}>
              {saved.length ? t("Không tìm thấy mục nào") : t("Sổ từ đang trống")}
            </T>
            <T style={{ fontSize: 14, color: C.plumMute }}>{saved.length ? t("Thử từ khoá khác nhé.") : t("Chạm vào từ trong phụ đề để lưu vào đây.")}</T>
          </View>
        ) : (
          <View>
            {list.map((x, i) => (
              <View key={x.id} style={[{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8 }, i < list.length - 1 && { borderBottomWidth: 1, borderBottomColor: C.line }]}>
                <Press noFeedback onPress={() => go(`/notebook/${encodeURIComponent(x.id)}`)} style={({ pressed }) => [{ flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 12 }, pressed && { opacity: 0.85 }]}>
                  <Film variant="v" source={x.thumb} imgH={52} pad={{ paddingVertical: 4, paddingHorizontal: 16 }} style={{ width: 116 }} />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <T f="dispSB" numberOfLines={1} style={{ fontSize: x.kind === "sentence" ? 21 : 23, lineHeight: (x.kind === "sentence" ? 21 : 23) * 1.2 }}>
                      {x.text}
                    </T>
                    <View style={{ marginTop: 2, flexDirection: "row", alignItems: "center", gap: 6 }}>
                      <TChip>{t(CHIP[x.kind])}</TChip>
                      <T style={{ fontSize: 12.5, color: C.plumMute }}>{fmtSaved(x.savedAt)}</T>
                    </View>
                  </View>
                </Press>
                <Press accessibilityLabel={t("Bỏ lưu {text}", { text: x.text })} onPress={() => unsave(x.id)} style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }}>
                  <Bookmark size={24} fill={C.terra} color={C.terra} />
                </Press>
              </View>
            ))}
          </View>
        )}
      </Body>
    </View>
  );
}
