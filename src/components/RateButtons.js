import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { CircleHelp } from "lucide-react-native";
import { C } from "../theme";
import { Btn, Dialog, Press, T } from "./ui";
import { RATINGS, RATING_LABEL, preview } from "../lib/srs";
import { t } from "../lib/i18n";

// One hue, dark to light: the darker the button, the sooner the card comes back (Quên → Khó → Nhớ → Dễ)
const shade = (bg, fg = C.plum) => ({ box: { backgroundColor: bg, borderWidth: 1.5, borderColor: bg === C.terra ? C.terra : C.plum }, fg });
export const RATE_STYLE = {
  again: shade(C.terra, C.cream),
  hard: shade(C.apricot),
  good: shade(C.peach),
  easy: shade(C.paper),
};
const WHEN = {
  again: "Không nhớ ra nghĩa.",
  hard: "Nhớ ra nhưng phải nghĩ lâu.",
  good: "Nhớ đúng, không khó lắm.",
  easy: "Nhớ ngay, không cần nghĩ.",
};

/**
 * Anki-style answer row: one button per rating, each showing when the card would come back.
 * `ratings` picks which buttons (default all 4); `labels` renames them for a mode (e.g. shadowing: "Chưa giống"…).
 * The full row of 4 has the question above it and "Giải thích": what each button means and when it brings the card back.
 */
export default function RateButtons({ card, onAnswer, ratings = RATINGS, labels = RATING_LABEL, title = "Bạn nhớ thẻ này thế nào?" }) {
  const [help, setHelp] = useState(false);
  const full = ratings === RATINGS;
  // each one rates and moves on at once: buttons, not radios (nothing stays selected)
  return (
    <View style={{ gap: 8 }}>
      {full && (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <T f="sansSB" style={{ flexShrink: 1, fontSize: 15 }}>
            {t(title)}
          </T>
          <Press onPress={() => setHelp(true)} hitSlop={10} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <CircleHelp size={17} color={C.terra} />
            <T f="sansSB" style={{ fontSize: 14, color: C.terra }}>
              {t("Giải thích")}
            </T>
          </Press>
        </View>
      )}
      <View accessibilityLabel={t(title)} style={{ flexDirection: "row", gap: 6 }}>
        {ratings.map((r) => (
          <Press key={r} accessibilityLabel={`${t(labels[r])}, ${t("gặp lại sau {d}", { d: preview(card, r) })}`} onPress={() => onAnswer(r)} style={[s.rate, RATE_STYLE[r].box]}>
            <T f="dispSB" numberOfLines={1} style={{ fontSize: 20, lineHeight: 26, color: RATE_STYLE[r].fg }}>
              {t(labels[r])}
            </T>
            <T f="sansSB" style={{ fontSize: 12, color: RATE_STYLE[r].fg }}>
              {preview(card, r)}
            </T>
          </Press>
        ))}
      </View>
      {full && (
        <Dialog visible={help} title={t("Chấm thẻ thế nào?")} onClose={() => setHelp(false)}>
          <T style={{ marginTop: 6, textAlign: "center", fontSize: 14.5, lineHeight: 20, color: C.plum2 }}>{t("Nút càng đậm màu thì thẻ quay lại càng sớm.")}</T>
          <View style={{ marginTop: 16, gap: 12 }}>
            {ratings.map((r) => (
              <View key={r} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View style={[s.key, RATE_STYLE[r].box]}>
                  <T f="dispSB" style={{ fontSize: 17, color: RATE_STYLE[r].fg }}>
                    {t(labels[r])}
                  </T>
                </View>
                <View style={{ flex: 1 }}>
                  <T style={{ fontSize: 14.5, lineHeight: 20 }}>{t(WHEN[r])}</T>
                  <T f="sansSB" style={{ fontSize: 13.5, lineHeight: 19, color: C.plum2 }}>
                    {t("Thẻ này gặp lại sau {d}", { d: preview(card, r).replace("<", "") })}
                  </T>
                </View>
              </View>
            ))}
          </View>
          <Btn block style={{ marginTop: 18 }} onPress={() => setHelp(false)}>
            {t("Đã hiểu")}
          </Btn>
        </Dialog>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  rate: { flex: 1, height: 58, borderRadius: 12, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  key: { width: 66, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
});
