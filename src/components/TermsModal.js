import { Modal, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CloseBtn, Press, T } from "./ui";
import { C } from "../theme";
import { t } from "../lib/i18n";

/* Demo wording that matches what the app really does; not reviewed legal text. */
const SECTIONS = [
  ["1. Tài khoản", "Bạn cần cung cấp tên và email đúng định dạng, tự giữ mật khẩu và chịu trách nhiệm về hoạt động trong tài khoản của mình."],
  ["2. Dữ liệu của bạn", "Đây là bản demo: tài khoản, từ đã lưu và tiến độ học chỉ được lưu trên thiết bị này. Đừng dùng mật khẩu bạn đang dùng ở nơi khác."],
  ["3. Nội dung video", "Video được phát từ YouTube và thuộc về tác giả của video. Bạn chỉ dùng cho việc học cá nhân."],
  ["4. Sử dụng hợp lệ", "Không sao chép, phát tán nội dung của ứng dụng cho mục đích thương mại và không cố phá hoại hệ thống."],
  ["5. Thay đổi điều khoản", "Điều khoản có thể được cập nhật. Khi có thay đổi quan trọng, ứng dụng sẽ thông báo cho bạn."],
];

/** The terms, read before ticking the box on the sign-up form. */
export default function TermsModal({ visible, onClose, onAgree }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.backdrop}>
        <View style={[s.sheet, { paddingBottom: 16 + insets.bottom }]}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <T f="dispSB" style={{ flex: 1, fontSize: 18 }}>
              {t("Điều khoản sử dụng").toUpperCase()}
            </T>
            <CloseBtn size={32} accessibilityLabel={t("Đóng")} onPress={onClose} hitSlop={6} />
          </View>
          <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ gap: 14 }}>
            {SECTIONS.map(([title, body]) => (
              <View key={title} style={{ gap: 4 }}>
                <T f="sansB" style={{ fontSize: 15 }}>
                  {t(title)}
                </T>
                <T style={{ fontSize: 14, lineHeight: 20, color: C.plum2 }}>{t(body)}</T>
              </View>
            ))}
          </ScrollView>
          <Press onPress={onAgree} style={s.agree}>
            <T f="dispSB" style={{ fontSize: 18, color: C.cream }}>
              {t("Tôi đồng ý").toUpperCase()}
            </T>
          </Press>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(58,27,40,0.6)" },
  sheet: { width: "100%", maxWidth: 430, alignSelf: "center", maxHeight: "80%", gap: 14, padding: 20, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: C.cream },
  agree: { height: 48, borderRadius: 12, backgroundColor: C.terra, alignItems: "center", justifyContent: "center" },
});
