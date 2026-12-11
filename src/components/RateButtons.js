import { StyleSheet, View } from "react-native";
import { C } from "../theme";
import { Press, T } from "./ui";
import { RATINGS, RATING_LABEL, preview } from "../lib/srs";
import { t } from "../lib/i18n";

// Quên reads as a miss, Nhớ is the main action, Dễ reads as a win
export const RATE_STYLE = {
  again: { box: { backgroundColor: C.bad100, borderWidth: 1.5, borderColor: C.bad }, fg: C.bad },
  hard: { box: { backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.plum }, fg: C.plum },
  good: { box: { backgroundColor: C.terra }, fg: C.cream },
  easy: { box: { backgroundColor: C.ok100, borderWidth: 1.5, borderColor: C.ok }, fg: C.ok },
};

/**
 * Anki-style answer row: one button per rating, each showing when the card would come back.
 * `ratings` picks which buttons (default all 4); `labels` renames them for a mode (e.g. shadowing: "Chưa giống"…).
 */
export default function RateButtons({ card, onAnswer, ratings = RATINGS, labels = RATING_LABEL, title = "Bạn nhớ thẻ này thế nào?" }) {
  // each one rates and moves on at once: buttons, not radios (nothing stays selected)
  return (
    <View accessibilityLabel={t(title)} style={{ flexDirection: "row", gap: 6 }}>
      {ratings.map((r) => (
        <Press key={r} accessibilityLabel={`${t(labels[r])}, ${t("gặp lại sau {d}", { d: preview(card, r) })}`} onPress={() => onAnswer(r)} style={[s.rate, RATE_STYLE[r].box]}>
          <T f="dispSB" numberOfLines={1} style={{ fontSize: 20, lineHeight: 26, color: RATE_STYLE[r].fg }}>
            {t(labels[r])}
          </T>
          <T f="sansSB" style={{ fontSize: 11.5, color: RATE_STYLE[r].fg, opacity: 0.85 }}>
            {preview(card, r)}
          </T>
        </Press>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  rate: { flex: 1, height: 58, borderRadius: 12, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
});
