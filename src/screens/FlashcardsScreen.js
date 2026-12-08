import { useState } from "react";
import { Image, View } from "react-native";
import { BookOpen, ChevronRight, Copy, Layers, ListChecks, Pencil, Play, Video } from "lucide-react-native";
import { C, IMG, RATIO } from "../theme";
import { Body, Brush, Header, Press, Ribbon, T, clamp, useVW } from "../components/ui";
import LoginPrompt from "../components/LoginPrompt";
import { useStore } from "../lib/store";
import { useGo } from "../lib/nav";
import { t } from "../lib/i18n";

const MODES = [
  { id: "mix", label: "KẾT HỢP", Icon: Layers },
  { id: "flip", label: "LẬT THẺ", Icon: Copy },
  { id: "quiz", label: "TRẮC NGHIỆM", Icon: ListChecks },
  { id: "fill", label: "ĐIỀN TỪ", Icon: Pencil },
];

export default function FlashcardsScreen() {
  const go = useGo();
  const { vw, width } = useVW();
  const [boxW, setBoxW] = useState(width - 32);
  const { user, dueCards, reviewMode, setReviewMode, startSession, resetDue, saved } = useStore();
  const n = dueCards.length;
  if (!user) return <LoginPrompt title={t("Ôn bằng Flashcard")} body={t("Đăng nhập để lưu từ vựng và ôn tập theo lịch với flashcard.")} />;

  const start = () => {
    let ids = dueCards.map((c) => c.id);
    if (!ids.length) {
      if (!saved.length) return;
      resetDue();
      ids = saved.map((c) => c.id);
    }
    startSession(reviewMode, ids);
    go("/flashcards/review");
  };

  const modeRows = [MODES.slice(0, 2), MODES.slice(2)];

  return (
    <View style={{ flex: 1 }}>
      <Header>
        <Press onPress={() => go("/explore")} accessibilityLabel={t("Khám phá video")} style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }}>
          <Video size={24} color={C.plum} />
        </Press>
      </Header>
      <Body contentStyle={{ paddingTop: 16 }}>
        <View>
          <T f="dispB" style={{ fontSize: clamp(34, vw(11), 46), lineHeight: clamp(34, vw(11), 46) * 1.06, textTransform: "uppercase" }}>
            {t("Đến giờ ôn rồi.")}
          </T>
          <Brush w={170} style={{ marginLeft: 60, marginTop: 2 }} />
        </View>

        {/* "HÔM NAY CÓ n THẺ CẦN ÔN" on the ticket-stack artwork */}
        <View
          accessibilityLabel={t("Hôm nay có {n} thẻ cần ôn", { n })}
          onLayout={(e) => setBoxW(e.nativeEvent.layout.width)}
          style={{ aspectRatio: 1.95, overflow: "hidden", justifyContent: "center", paddingTop: "12%", paddingRight: "18%", paddingBottom: "3%", paddingLeft: "11%" }}
        >
          {/* background: center / 116% auto no-repeat */}
          <Image
            source={IMG.reviewStack}
            resizeMode="stretch"
            style={{ position: "absolute", width: boxW * 1.16, height: (boxW * 1.16) / RATIO.reviewStack, left: -boxW * 0.08, top: (boxW / 1.95 - (boxW * 1.16) / RATIO.reviewStack) / 2 }}
          />
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <T f="dispB" style={{ flex: 1, fontSize: 20, lineHeight: 22 }}>
              {t("HÔM NAY\nCÓ")}
            </T>
            <T f="dispB" style={{ fontSize: clamp(56, vw(19), 76), lineHeight: clamp(56, vw(19), 76) * 1.1, color: C.terra }}>
              {n}
            </T>
            <T f="dispB" style={{ flex: 1, fontSize: 20, lineHeight: 22 }}>
              {t("THẺ\nCẦN ÔN")}
            </T>
          </View>
        </View>

        <Ribbon variant="video" onPress={start} disabled={!n && !saved.length} style={{ alignSelf: "center", marginTop: 8, height: 60, width: "78%" }} textStyle={{ fontSize: 28 }}>
          {n ? t("Ôn ngay") : t("Ôn lại tất cả")}
          <Play size={22} color={C.cream} fill={C.cream} />
        </Ribbon>

        <View style={{ marginTop: 4, gap: 10 }} accessibilityRole="radiogroup" accessibilityLabel={t("Chế độ ôn tập")}>
          {modeRows.map((row, r) => (
            <View key={r} style={{ flexDirection: "row", gap: 10 }}>
              {row.map(({ id, label, Icon }) => {
                const on = reviewMode === id;
                return (
                  <Press
                    key={id}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    onPress={() => setReviewMode(id)}
                    style={{ flex: 1, height: 50, flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 12, paddingHorizontal: 14, ...(on ? { borderWidth: 2, borderColor: C.terra, backgroundColor: C.peach2 } : { borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper }) }}
                  >
                    <Icon size={20} color={C.plum} />
                    {/* shrinks to fit a narrow phone (half-width button) instead of spilling out */}
                    <T f="dispSB" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={{ flexShrink: 1, fontSize: 17 }}>
                      {t(label)}
                    </T>
                  </Press>
                );
              })}
            </View>
          ))}
        </View>

        <Press onPress={() => go("/notebook")} style={{ marginTop: 2, flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View style={{ height: 1, flex: 1, backgroundColor: C.plum }} />
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <BookOpen size={20} color={C.plum} />
            <T f="dispSB" style={{ fontSize: 19 }}>
              {t("SỔ TỪ")}
            </T>
            <ChevronRight size={18} color={C.plum} />
          </View>
          <View style={{ height: 1, flex: 1, backgroundColor: C.plum }} />
        </Press>
      </Body>
    </View>
  );
}
