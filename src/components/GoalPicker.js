import { Modal, Pressable, StyleSheet, View } from "react-native";
import { C, shadowFloat } from "../theme";
import { Radio, T } from "./ui";
import { GOALS } from "../lib/stats";
import { useStore } from "../lib/store";
import { t } from "../lib/i18n";

/** Bottom-centered sheet to pick the daily review goal (cards / day). Used on Cá nhân and in Cài đặt → Ôn tập. */
export default function GoalPicker({ visible, onClose }) {
  const { goalCards, setProfile } = useStore();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose}>
        <Pressable style={s.sheet} onPress={() => {}}>
          <T f="dispSB" style={{ fontSize: 24, textAlign: "center" }}>
            {t("Mục tiêu mỗi ngày")}
          </T>
          <T style={{ marginTop: 2, marginBottom: 8, textAlign: "center", fontSize: 14, color: C.plumMute }}>
            {t("Số thẻ bạn muốn ôn mỗi ngày")}
          </T>
          <View accessibilityRole="radiogroup" style={s.card}>
            {GOALS.map((g, i) => {
              const on = goalCards === g.n;
              return (
                <Pressable
                  key={g.n}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  onPress={() => {
                    setProfile({ goalCards: g.n });
                    onClose();
                  }}
                  style={[s.row, i > 0 && s.divider]}
                >
                  <View style={{ flex: 1 }}>
                    <T f="sansM" style={{ fontSize: 16 }}>
                      {t("{n} thẻ / ngày", { n: g.n })}
                    </T>
                    <T style={{ fontSize: 12.5, color: C.plumMute }}>{t(g.d)}</T>
                  </View>
                  <Radio on={on} />
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(30,15,21,0.45)", alignItems: "center", justifyContent: "center", padding: 24 },
  sheet: { width: "100%", maxWidth: 360, borderRadius: 20, backgroundColor: C.cream, padding: 20, ...shadowFloat },
  card: { borderRadius: 14, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, paddingHorizontal: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 },
  divider: { borderTopWidth: 1, borderTopColor: C.line },
});
