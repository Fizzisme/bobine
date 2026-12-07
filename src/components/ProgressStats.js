import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Check, Target } from "lucide-react-native";
import { C } from "../theme";
import { Btn, Press, T } from "./ui";
import GoalPicker from "./GoalPicker";
import { STAGE_LABEL } from "../lib/srs";
import { doneOn, goalWeek, retention, stageCounts } from "../lib/stats";
import { useStore } from "../lib/store";
import { useGo } from "../lib/nav";
import { t } from "../lib/i18n";

const WEEKDAY = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
export const STAGE_COLOR = { new: C.apricot, learn: C.terra, review: C.plum2, mature: C.ok };

/** "Tiến độ" on Cá nhân: today's goal, three headline numbers, and how well the saved words are known. */
export default function ProgressStats() {
  const go = useGo();
  const { log, now, goalCards, saved } = useStore();
  const [picking, setPicking] = useState(false);
  const done = doneOn(log, now);
  const met = done >= goalCards;
  const week = goalWeek(log, now, goalCards);
  const metDays = week.filter((d) => d.met).length;
  const { done: month, rate } = retention(log, now, 30);
  const stages = stageCounts(saved);
  const total = Object.values(stages).reduce((a, b) => a + b, 0);

  return (
    <View style={{ gap: 10 }}>
      <T f="dispSB" style={{ fontSize: 24, lineHeight: 28 }}>
        {t("Tiến độ")}
      </T>

      {/* today's goal */}
      <View style={s.card}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Target size={18} color={C.terra} />
          <T f="dispSB" style={{ flex: 1, fontSize: 17, textTransform: "uppercase" }}>
            {t("Mục tiêu hôm nay")}
          </T>
          <Press onPress={() => setPicking(true)} accessibilityLabel={t("Đổi mục tiêu mỗi ngày")} style={{ paddingVertical: 6, paddingLeft: 8 }}>
            <T f="sansSB" style={{ fontSize: 14, color: C.terra }}>
              {t("Đổi")}
            </T>
          </Press>
        </View>
        <View style={{ marginTop: 4, flexDirection: "row", alignItems: "flex-end", gap: 12 }}>
          <T style={{ flex: 1 }}>
            <T f="dispB" style={{ fontSize: 44, color: met ? C.ok : C.terra }}>
              {done}
            </T>
            <T f="dispSB" style={{ fontSize: 22 }}>
              {` / ${t("{n} thẻ", { n: goalCards })}`}
            </T>
          </T>
          {!met && (
            <Btn onPress={() => go("/flashcards")} style={{ height: 40, paddingHorizontal: 16, marginBottom: 8 }} textStyle={{ fontSize: 17 }}>
              {t("Ôn ngay")}
            </Btn>
          )}
        </View>
        <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: goalCards, now: Math.min(done, goalCards) }} style={s.track}>
          <View style={{ width: `${Math.min(100, (done / goalCards) * 100)}%`, height: "100%", borderRadius: 5, backgroundColor: met ? C.ok : C.terra }} />
        </View>
        <T f="sansM" style={{ marginTop: 6, fontSize: 13.5, color: met ? C.ok : C.plum2 }}>
          {met ? t("Đạt mục tiêu hôm nay rồi! Ôn thêm thì càng nhớ lâu.") : t("Còn {n} thẻ nữa là đạt mục tiêu.", { n: goalCards - done })}
        </T>

        {/* this week, one stamp per day the goal was met */}
        <View style={[s.divider, { marginTop: 12, paddingTop: 10 }]}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            {week.map((d, i) => (
              <View key={i} accessibilityLabel={`${d.today ? t("Hôm nay") : t(WEEKDAY[d.day])}: ${d.done}`} style={{ alignItems: "center", gap: 4 }}>
                <View style={[s.stamp, d.met && { backgroundColor: C.ok, borderColor: C.ok }, d.today && !d.met && { borderColor: C.terra, borderWidth: 2 }]}>
                  {d.met ? (
                    <Check size={15} color={C.paper} strokeWidth={3} />
                  ) : (
                    <T f="sansSB" style={{ fontSize: 11, color: d.today ? C.terra : C.plumMute }}>
                      {d.done}
                    </T>
                  )}
                </View>
                <T f={d.today ? "sansB" : "sansM"} style={{ fontSize: 12, color: d.today ? C.terra : C.plumMute }}>
                  {d.today ? t("Nay") : t(WEEKDAY[d.day])}
                </T>
              </View>
            ))}
          </View>
          <T style={{ marginTop: 6, fontSize: 13, color: C.plumMute }}>{t("7 ngày qua: đạt mục tiêu {n}/7 ngày", { n: metDays })}</T>
        </View>
      </View>

      {/* headline numbers */}
      <View style={{ flexDirection: "row", gap: 8 }}>
        {[
          [String(stages.mature), t("Từ đã thuộc"), t("trên {n} từ", { n: total })],
          [rate == null ? "–" : `${Math.round(rate * 100)}%`, t("Tỉ lệ nhớ"), t("khi ôn, 30 ngày")],
          [String(month), t("Thẻ đã ôn"), t("trong 30 ngày")],
        ].map(([v, k, sub]) => (
          <View key={k} accessibilityLabel={`${k}: ${v} ${sub}`} style={[s.card, { flex: 1, paddingHorizontal: 10, paddingVertical: 10 }]}>
            <T f="dispB" style={{ fontSize: 28, lineHeight: 32, color: C.terra }}>
              {v}
            </T>
            <T f="sansSB" style={{ fontSize: 13, lineHeight: 17 }}>
              {k}
            </T>
            <T style={{ fontSize: 11.5, lineHeight: 15, color: C.plumMute }}>{sub}</T>
          </View>
        ))}
      </View>

      {/* how well the saved words are known */}
      <View style={s.card} accessibilityLabel={t("Độ thuộc từ")}>
        <T f="dispSB" style={{ fontSize: 17, textTransform: "uppercase" }}>
          {t("Độ thuộc từ")}
        </T>
        <View style={[s.track, { height: 14, borderRadius: 7, flexDirection: "row", overflow: "hidden" }]}>
          {Object.entries(stages).map(([k, n]) => (n ? <View key={k} style={{ flex: n, backgroundColor: STAGE_COLOR[k] }} /> : null))}
        </View>
        <View style={{ marginTop: 10, flexDirection: "row", flexWrap: "wrap", rowGap: 6 }}>
          {Object.entries(stages).map(([k, n]) => (
            <View key={k} style={{ width: "50%", flexDirection: "row", alignItems: "center", gap: 6 }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: STAGE_COLOR[k] }} />
              <T f="sansM" style={{ fontSize: 14 }}>
                {t(STAGE_LABEL[k])}
              </T>
              <T f="dispB" style={{ fontSize: 16 }}>
                {n}
              </T>
            </View>
          ))}
        </View>
      </View>

      <GoalPicker visible={picking} onClose={() => setPicking(false)} />
    </View>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 14, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, padding: 14 },
  track: { marginTop: 8, height: 10, borderRadius: 5, backgroundColor: C.cream2 },
  divider: { borderTopWidth: 1, borderTopColor: C.line },
  stamp: { width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.cream, alignItems: "center", justifyContent: "center" },
});
