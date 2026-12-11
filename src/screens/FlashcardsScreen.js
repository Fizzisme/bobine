import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import { CalendarDays, Play } from "lucide-react-native";
import { SvgXml } from "react-native-svg";
import { MODE_ICON } from "../components/icons";
import { C, IMG, RATIO } from "../theme";
import { Body, Brush, Header, HelpBtn, Press, Ribbon, T, clamp, useVW } from "../components/ui";
import LoginPrompt from "../components/LoginPrompt";
import { useStore } from "../lib/store";
import { DAY, forecast, srsOf, stageOf } from "../lib/srs";
import { useGo } from "../lib/nav";
import { t } from "../lib/i18n";

// icons: hand-drawn MODE_ICON (icons.js), keyed by the mode id
const MODES = [
  { id: "mix", label: "KẾT HỢP" },
  { id: "flip", label: "LẬT THẺ" },
  { id: "quiz", label: "TRẮC NGHIỆM" },
  { id: "fill", label: "ĐIỀN TỪ" },
  { id: "dictate", label: "NGHE CHÉP" },
  { id: "shadow", label: "NHẠI THEO" },
];

export default function FlashcardsScreen() {
  const go = useGo();
  const { vw, width } = useVW();
  const [boxW, setBoxW] = useState(width - 32);
  const { user, dueCards, reviewMode, setReviewMode, startSession, saved, now } = useStore();
  const n = dueCards.length;
  // today's pile split the way Anki shows it: never seen · still learning · coming back for review
  const split = { new: 0, learn: 0, review: 0 };
  dueCards.forEach((c) => (split[stageOf(c) === "new" ? "new" : stageOf(c) === "learn" ? "learn" : "review"] += 1));
  const days = forecast(saved, now, 7);
  if (!user) return <LoginPrompt guide="flashcards" title={t("Ôn bằng Flashcard")} body={t("Đăng nhập để lưu từ vựng và ôn tập theo lịch với flashcard.")} />;

  const start = () => {
    let ids = dueCards.map((c) => c.id);
    // nothing due: "Ôn sớm" reviews the cards that come due soonest (their schedule still moves with the answers)
    if (!ids.length) ids = [...saved].sort((a, b) => srsOf(a).dueAt - srsOf(b).dueAt).slice(0, EARLY).map((c) => c.id);
    if (!ids.length) return;
    startSession(reviewMode, ids);
    go("/flashcards/review");
  };

  const modeRows = [MODES.slice(0, 2), MODES.slice(2, 4), MODES.slice(4)];

  return (
    <View style={{ flex: 1 }}>
      <Header>
        <HelpBtn section="flashcards" />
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

        {n > 0 ? (
          <View accessibilityLabel={t("{a} thẻ mới, {b} đang học, {c} ôn lại", { a: split.new, b: split.learn, c: split.review })} style={{ marginTop: -6, flexDirection: "row", justifyContent: "center", gap: 16 }}>
            {[
              ["new", "Mới"],
              ["learn", "Đang học"],
              ["review", "Đang ôn"], // same stage name as the notebook and "Độ thuộc từ"
            ].map(([k, label]) => (
              <View key={k} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: STAGE_DOT[k] }} />
                <T f="sansM" style={{ fontSize: 14 }}>
                  {t(label)}
                </T>
                <T f="dispB" style={{ fontSize: 17 }}>
                  {split[k]}
                </T>
              </View>
            ))}
          </View>
        ) : (
          <T f="sansM" style={{ marginTop: -6, textAlign: "center", fontSize: 14.5, color: C.plum2 }}>
            {saved.length ? t("Hôm nay xong rồi! Ngày mai có {n} thẻ.", { n: days[1] }) : t("Lưu từ khi xem video để bắt đầu ôn.")}
          </T>
        )}

        <T f="sansSB" style={{ marginTop: 10, marginBottom: -4, fontSize: 12.5, letterSpacing: 0.6, color: C.plumMute }}>
          {t("Chọn cách ôn").toUpperCase()}
        </T>
        <View style={{ marginTop: 6, gap: 10 }} accessibilityRole="radiogroup" accessibilityLabel={t("Chế độ ôn tập")}>
          {modeRows.map((row, r) => (
            <View key={r} style={{ flexDirection: "row", gap: 10 }}>
              {row.map(({ id, label }) => {
                const on = reviewMode === id;
                return (
                  <Press
                    key={id}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    onPress={() => setReviewMode(id)}
                    style={{ flex: 1, minHeight: 54, flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 14, paddingHorizontal: 12, ...(on ? { borderWidth: 2, borderColor: C.terra, backgroundColor: C.peach2 } : { borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper }) }}
                  >
                    {/* like the tab bar: grey and faded until picked, full color when picked */}
                    <View style={{ opacity: on ? 1 : 0.6 }}>
                      <SvgXml xml={on ? MODE_ICON[id].on : MODE_ICON[id].off} width={24} height={24} />
                    </View>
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

        {saved.length ? (
          <Ribbon variant="video" onPress={start} style={{ alignSelf: "center", marginTop: 12, height: 60, width: "78%" }} textStyle={{ fontSize: 34 }}>
            {n ? t("Ôn ngay") : t("Ôn sớm")}
            <Play size={22} color={C.cream} fill={C.cream} />
          </Ribbon>
        ) : (
          // nothing to review yet: the next step is a video to save words from
          <Ribbon variant="video" onPress={() => go("/explore")} style={{ alignSelf: "center", marginTop: 12, height: 60, width: "78%" }} textStyle={{ fontSize: 26 }}>
            {t("Khám phá video")}
          </Ribbon>
        )}

        {saved.length > 0 && (
          <>
            {/* divider with a label, like the old "SỔ TỪ" one, but just a heading (not a link) */}
            <View accessibilityRole="header" style={{ marginTop: 14, flexDirection: "row", alignItems: "center", gap: 12 }}>
              <View style={{ height: 1, flex: 1, backgroundColor: C.plum }} />
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <CalendarDays size={20} color={C.plum} />
                <T f="dispSB" style={{ fontSize: 19, textTransform: "uppercase" }}>
                  {t("Lịch ôn")}
                </T>
              </View>
              <View style={{ height: 1, flex: 1, backgroundColor: C.plum }} />
            </View>
            <Forecast days={days} now={now} />
          </>
        )}

      </Body>
    </View>
  );
}

const EARLY = 10; // cards in an "Ôn sớm" session
const STAGE_DOT = { new: C.apricot, learn: C.terra, review: C.plum2 };
const WEEKDAY = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

/** "Lịch ôn 7 ngày tới": cards coming due each day, today first (overdue counted in today). */
function Forecast({ days, now }) {
  const max = Math.max(1, ...days);
  const total = days.reduce((a, b) => a + b, 0);
  return (
    <View style={fs.card} accessibilityLabel={t("Lịch ôn 7 ngày tới")}>
      <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" }}>
        <T f="dispSB" style={{ fontSize: 19, textTransform: "uppercase" }}>
          {t("7 ngày tới")}
        </T>
        <T f="sansM" style={{ fontSize: 13, color: C.plumMute }}>
          {t("{n} thẻ", { n: total })}
        </T>
      </View>
      <View style={{ marginTop: 10, flexDirection: "row", alignItems: "flex-end", gap: 6 }}>
        {days.map((c, i) => {
          const today = i === 0;
          return (
            <View key={i} accessibilityLabel={`${today ? t("Hôm nay") : t(WEEKDAY[new Date(now + i * DAY).getDay()])}: ${c}`} style={{ flex: 1, alignItems: "center", gap: 4 }}>
              <T f="dispB" style={{ fontSize: 15, color: c ? (today ? C.terra : C.plum) : C.plumMute }}>
                {c}
              </T>
              <View style={{ alignSelf: "stretch", height: 56, justifyContent: "flex-end", borderRadius: 4, backgroundColor: C.cream2 }}>
                <View style={{ height: `${(c / max) * 100}%`, minHeight: c ? 4 : 0, borderRadius: 4, backgroundColor: today ? C.terra : C.plum }} />
              </View>
              <T f={today ? "sansB" : "sansM"} style={{ fontSize: 12, color: today ? C.terra : C.plumMute }}>
                {today ? t("Nay") : t(WEEKDAY[new Date(now + i * DAY).getDay()])}
              </T>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const fs = StyleSheet.create({
  card: { borderRadius: 14, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, padding: 14 },
});
