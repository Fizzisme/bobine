import { useEffect } from "react";
import { Image, ScrollView, View } from "react-native";
import { C, IMG, RATIO } from "../theme";
import { Btn, Header, Holes, T, Ticket, clamp, useVW } from "../components/ui";
import { Spark } from "../components/icons";
import { useStore } from "../lib/store";
import { RATINGS, RATING_LABEL, forecast } from "../lib/srs";
import { doneOn } from "../lib/stats";
import { useGo } from "../lib/nav";
import { t } from "../lib/i18n";

export default function ResultScreen() {
  const go = useGo();
  const { vw, vh } = useVW();
  const { result, startSession, saved, now, log, goalCards } = useStore();
  const today = doneOn(log, now);
  const tomorrow = forecast(saved, now, 2)[1];

  useEffect(() => {
    if (!result) go("/flashcards");
  }, [result, go]);
  if (!result) return null;

  const wrong = result.total - result.correct;
  const redo = () => {
    startSession(result.mode, result.wrongIds);
    go("/flashcards/review");
  };
  const mascotW = clamp(84, vw(28), 118);
  const dash = { hole: 6, gap: 6 };

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}>
      <View style={{ overflow: "hidden" }}>
        <Header>{null}</Header>
        {/* plum film strip across the top-right corner */}
        <View pointerEvents="none" style={{ position: "absolute", right: -16, top: -6, height: 40, width: 150, backgroundColor: C.plum, transformOrigin: "top right", transform: [{ rotate: "-24deg" }] }}>
          <Holes style={{ left: 6, right: 6, top: 4, height: 5 }} />
        </View>
      </View>
      <Image source={IMG.photoCheer} accessibilityLabel={t("Cô gái reo mừng")} style={{ height: clamp(120, vh(24), 178), width: "100%" }} resizeMode="cover" />
      <View style={{ flex: 1, alignItems: "center", gap: 8, paddingHorizontal: 16, paddingBottom: 16, paddingTop: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Spark flip />
          <T f="dispB" style={{ fontSize: clamp(32, vw(10.4), 46), lineHeight: clamp(32, vw(10.4), 46) * 1.1 }}>
            {t("Hết suất ôn!")}
          </T>
          <Spark />
        </View>
        <Image source={IMG.mascotTicket} accessibilityLabel={t("Bobine vui mừng")} style={{ width: mascotW, height: mascotW / RATIO.mascotTicket }} resizeMode="contain" />
        <Ticket style={{ alignSelf: "stretch", borderRadius: 8, backgroundColor: C.terra, paddingHorizontal: 26, paddingBottom: 14, paddingTop: 18 }}>
          <Holes {...dash} style={{ left: 24, right: 24, top: 6, height: 4, opacity: 0.8 }} />
          <Holes {...dash} style={{ left: 24, right: 24, bottom: 6, height: 4, opacity: 0.8 }} />
          <T style={{ textAlign: "center", color: C.cream }}>
            <T f="dispB" style={{ fontSize: 52, color: C.cream }}>
              {result.correct}/{result.total}
            </T>{" "}
            <T f="sansM" style={{ fontSize: 20, color: C.cream }}>
              {t("chính xác")}
            </T>
          </T>
          <View style={{ marginHorizontal: 10, marginTop: 6, marginBottom: 8, height: 1, backgroundColor: "rgba(254,242,226,0.6)" }} />
          {wrong > 0 ? (
            <T f="sansM" style={{ textAlign: "center", fontSize: 20, color: C.cream }}>
              <T f="dispB" style={{ fontSize: 26, color: C.cream }}>
                {wrong}
              </T>{" "}
              {t("thẻ cần ôn lại")}
            </T>
          ) : (
            <T f="sansM" style={{ textAlign: "center", fontSize: 20, color: C.cream }}>
              {t("Không còn thẻ nào cần ôn lại")}
            </T>
          )}
        </Ticket>
        {result.counts && (
          // how each card was rated, and what that means for tomorrow
          <View style={{ alignSelf: "stretch", gap: 8 }}>
            <View style={{ flexDirection: "row", gap: 6 }}>
              {RATINGS.map((r) => (
                <View key={r} style={{ flex: 1, alignItems: "center", borderRadius: 10, paddingVertical: 6, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.line }}>
                  <T f="dispB" style={{ fontSize: 22, color: RATE_FG[r] }}>
                    {result.counts[r]}
                  </T>
                  <T f="sansM" style={{ fontSize: 12.5, color: C.plum2 }}>
                    {t(RATING_LABEL[r])}
                  </T>
                </View>
              ))}
            </View>
            <T style={{ textAlign: "center", fontSize: 14, color: C.plum2 }}>
              {result.skipped ? `${t("Bỏ qua {n} thẻ", { n: result.skipped })} · ` : ""}
              {t("Ngày mai có {n} thẻ cần ôn", { n: tomorrow })}
            </T>
            <T f="sansSB" style={{ textAlign: "center", fontSize: 14, color: today >= goalCards ? C.ok : C.terra }}>
              {today >= goalCards ? t("Đạt mục tiêu hôm nay: {a}/{b} thẻ", { a: today, b: goalCards }) : t("Mục tiêu hôm nay: {a}/{b} thẻ", { a: today, b: goalCards })}
            </T>
          </View>
        )}
        <View style={{ marginTop: 4, gap: 10, alignSelf: "stretch" }}>
          {wrong > 0 && (
            <Btn v="plum" block onPress={redo}>
              {t("Ôn lại {n} thẻ", { n: wrong })}
            </Btn>
          )}
          <Btn v="out" block onPress={() => go("/flashcards")}>
            {t("Hoàn tất")}
          </Btn>
        </View>
      </View>
    </ScrollView>
  );
}

const RATE_FG = { again: C.bad, hard: C.plum, good: C.terra, easy: C.ok };
