import { useState } from "react";
import { Image, Modal, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SvgXml } from "react-native-svg";
import { Pencil } from "lucide-react-native";
import { PROFILE_ICON } from "../components/icons";
import { C, IMG } from "../theme";
import { CloseBtn, ConfirmDialog, Header, HelpBtn, Press, T } from "../components/ui";
import LoginPrompt from "../components/LoginPrompt";
import ProgressStats from "../components/ProgressStats";
import { useStore } from "../lib/store";
import { useGo } from "../lib/nav";
import { t } from "../lib/i18n";

/** Custom artwork for the demo account (everyone else gets the default art). */
const FIZZ_EMAIL = "23521155@gm.uit.edu.vn";

/** Full-screen photo viewer (like Facebook): tap the photo to close, pinch to zoom on iOS. */
function PhotoViewer({ source, onClose }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const a = source ? Image.resolveAssetSource(source) : null;
  return (
    <Modal visible={!!source} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: "#000" }}>
        {a && (
          <ScrollView maximumZoomScale={4} minimumZoomScale={1} bouncesZoom centerContent showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}>
            <Pressable onPress={onClose}>
              <Image source={source} resizeMode="contain" style={{ width, height: (width * a.height) / a.width }} accessibilityLabel={t("Ảnh phóng to")} />
            </Pressable>
          </ScrollView>
        )}
        <CloseBtn accessibilityLabel={t("Đóng ảnh")} onPress={onClose} hitSlop={10} style={{ position: "absolute", top: insets.top + 8, left: 16, borderWidth: 1.5, borderColor: "rgba(254,242,226,0.55)" }} />
      </View>
    </Modal>
  );
}


export default function ProfileScreen() {
  const go = useGo();
  const { user, logout, showToast, level, saved, baseSaved, streak, watched = {} } = useStore();
  const [leaving, setLeaving] = useState(false); // "Đăng xuất" asks first
  const [viewing, setViewing] = useState(null);
  const isFizz = user?.email === FIZZ_EMAIL;
  if (!user) return <LoginPrompt guide title={t("Hồ sơ của bạn")} body={t("Đăng nhập để theo dõi tiến độ học, chuỗi ngày và từ đã lưu.")} />;

  const rows = [
    { icon: "time", label: t("Thời gian học"), value: t("3 giờ 40 phút") },
    { icon: "saved", label: t("Từ đã lưu"), value: t("{n} từ", { n: baseSaved + saved.length }), href: "/notebook" },
    { icon: "watched", label: t("Video đã xem"), value: t("{n} video", { n: Object.keys(watched).length }), href: "/history" },
    { icon: "streak", label: t("Chuỗi ngày học"), value: t("{n} ngày", { n: streak.count }) },
  ];

  return (
    <ScrollView style={{ flex: 1 }}>
      <PhotoViewer source={viewing} onClose={() => setViewing(null)} />
      <ConfirmDialog
        visible={leaving}
        title={t("Đăng xuất?")}
        body={t("Sổ từ và tiến độ của bạn vẫn được giữ. Đăng nhập lại để học tiếp.")}
        cancel={t("Ở lại")}
        ok={t("Đăng xuất")}
        onCancel={() => setLeaving(false)}
        onOk={() => {
          setLeaving(false);
          logout();
          go("/welcome", { reset: true });
        }}
      />
      <Header>
        <HelpBtn />
      </Header>
      <View>
        <Pressable accessibilityLabel={t("Xem ảnh bìa")} onPress={() => setViewing(isFizz ? IMG.fizzCover : IMG.photoProfile)}>
          <Image source={isFizz ? IMG.fizzCover : IMG.photoProfile} style={{ height: 112, width: "100%" }} resizeMode="cover" />
        </Pressable>
        <EditBtn label={t("Đổi ảnh bìa")} onPress={() => showToast(t("Đổi ảnh sẽ có ở bản sau."))} style={{ right: 12, top: 12 }} />
      </View>

      <View style={{ gap: 32, paddingHorizontal: 20, paddingBottom: 32 }}>
        {/* identity */}
        <View style={{ marginTop: -48, alignItems: "center", zIndex: 10 }}>
          <View style={s.avatarRing}>
            <View style={s.avatar}>
              <Pressable accessibilityLabel={t("Xem ảnh đại diện")} onPress={() => setViewing(isFizz ? IMG.fizzAvatar : IMG.avatar)} style={{ flex: 1 }}>
                <Image source={isFizz ? IMG.fizzAvatar : IMG.avatar} style={{ width: "100%", height: "100%", borderRadius: 999 }} accessibilityLabel={t("Ảnh đại diện")} />
              </Pressable>
            </View>
            <EditBtn label={t("Đổi ảnh đại diện")} onPress={() => showToast(t("Đổi ảnh sẽ có ở bản sau."))} style={{ right: 0, bottom: 0 }} />
          </View>
          <T f="dispB" style={{ marginTop: 12, fontSize: 32, lineHeight: 35, textAlign: "center" }}>
            {user.name}
          </T>
          <T style={{ color: C.plumMute, textAlign: "center" }}>{user.email}</T>
          <View style={{ marginTop: 8, flexDirection: "row", alignItems: "center", gap: 12 }}>
            <View style={{ borderRadius: 8, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, paddingHorizontal: 10, paddingVertical: 4 }}>
              <T f="sansSB">{t("Trình độ {level}", { level })}</T>
            </View>
            <Press onPress={() => go("/start?only=level")} style={{ paddingVertical: 8 }}>
              <T f="sansSB" style={{ color: C.terra }}>
                {t("Đổi trình độ")}
              </T>
            </Press>
          </View>
        </View>

        {/* "Tiến độ" already shows the last 7 days (goal stamps), so there is no second weekly chart */}
        <ProgressStats />

        <View style={s.group}>
          {rows.map(({ icon, label, value, href }, i) => {
            const inner = (
              <>
                <RowIcon name={icon} />
                <T f="sansM" style={{ flex: 1 }}>
                  {label}
                </T>
                <T f="dispSB" style={{ fontSize: 18, color: C.terra }}>
                  {value}
                </T>
                {href ? <Chevron /> : <View style={{ width: 18 }} />}
              </>
            );
            const style = [s.row, i > 0 && s.divider];
            return href ? (
              <Press key={label} onPress={() => go(href)} style={style}>
                {inner}
              </Press>
            ) : (
              <View key={label} style={style}>
                {inner}
              </View>
            );
          })}
        </View>

        <View style={s.group}>
          <Press onPress={() => go("/settings")} style={s.row}>
            <RowIcon name="settings" />
            <T f="sansM" style={{ flex: 1 }}>
              {t("Cài đặt học tập")}
            </T>
            <Chevron />
          </Press>
          <Press onPress={() => go("/guide")} style={[s.row, s.divider]}>
            <RowIcon name="guide" />
            <T f="sansM" style={{ flex: 1 }}>
              {t("Hướng dẫn sử dụng")}
            </T>
            <Chevron />
          </Press>
          <Press
            onPress={() => setLeaving(true)}
            style={[s.row, s.divider]}
          >
            <RowIcon name="logout" />
            <T f="sansM" style={{ flex: 1, color: C.terra }}>
              {t("Đăng xuất")}
            </T>
          </Press>
        </View>
      </View>
    </ScrollView>
  );
}

/** Pencil on the cover and the avatar: says both can be changed (the change itself is not built yet, a toast says so). */
const EditBtn = ({ label, onPress, style }) => (
  <Press accessibilityLabel={label} onPress={onPress} hitSlop={8} style={[s.edit, style]}>
    <Pencil size={16} color={C.plum} strokeWidth={2.4} />
  </Press>
);

/** Hand-drawn row icon of the Cá nhân lists (PROFILE_ICON), and the matching "›" of rows that open a page. */
const RowIcon = ({ name }) => <SvgXml xml={PROFILE_ICON[name]} width={26} height={26} />;
const Chevron = () => <SvgXml xml={PROFILE_ICON.chevron} width={18} height={18} />;

const s = StyleSheet.create({
  edit: { position: "absolute", width: 32, height: 32, borderRadius: 16, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, alignItems: "center", justifyContent: "center" },
  avatarRing: { width: 104, height: 104, borderRadius: 52, backgroundColor: C.cream, padding: 4 },
  avatar: { flex: 1, borderRadius: 999, backgroundColor: C.plum, padding: 5 },
  group: { borderRadius: 14, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, paddingHorizontal: 16 },
  row: { minHeight: 56, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12 },
  divider: { borderTopWidth: 1, borderTopColor: C.line },
});
