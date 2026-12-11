import { useState } from "react";
import { Image, Modal, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Bookmark, ChevronRight, Clapperboard, Flame, History, LogOut, Settings, X } from "lucide-react-native";
import { C, IMG } from "../theme";
import { Header, Holes, Press, T } from "../components/ui";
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
        <Pressable accessibilityLabel={t("Đóng ảnh")} onPress={onClose} hitSlop={10} style={{ position: "absolute", top: insets.top + 8, left: 16, width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.18)", alignItems: "center", justifyContent: "center" }}>
          <X size={22} color="#fff" />
        </Pressable>
      </View>
    </Modal>
  );
}

const DAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"]; // translated via t() when rendered

export default function ProfileScreen() {
  const go = useGo();
  const { user, logout, level, week, saved, baseSaved, streak, watched = {} } = useStore();
  const [viewing, setViewing] = useState(null);
  const today = (new Date().getDay() + 6) % 7;
  const isFizz = user?.email === FIZZ_EMAIL;
  if (!user) return <LoginPrompt title={t("Hồ sơ của bạn")} body={t("Đăng nhập để theo dõi tiến độ học, chuỗi ngày và từ đã lưu.")} />;

  const rows = [
    { Icon: Clapperboard, label: t("Thời gian học"), value: t("3 giờ 40 phút") },
    { Icon: Bookmark, label: t("Từ đã lưu"), value: t("{n} từ", { n: baseSaved + saved.length }), href: "/notebook" },
    { Icon: History, label: t("Video đã xem"), value: t("{n} video", { n: Object.keys(watched).length }), href: "/history" },
    { Icon: Flame, label: t("Chuỗi ngày học"), value: t("{n} ngày", { n: streak.count }), flame: true },
  ];

  return (
    <ScrollView style={{ flex: 1 }}>
      <PhotoViewer source={viewing} onClose={() => setViewing(null)} />
      <Header>{null}</Header>
      <Pressable accessibilityLabel={t("Xem ảnh bìa")} onPress={() => setViewing(isFizz ? IMG.fizzCover : IMG.photoProfile)}>
        <Image source={isFizz ? IMG.fizzCover : IMG.photoProfile} style={{ height: 112, width: "100%" }} resizeMode="cover" />
      </Pressable>

      <View style={{ gap: 32, paddingHorizontal: 20, paddingBottom: 32 }}>
        {/* identity */}
        <View style={{ marginTop: -48, alignItems: "center", zIndex: 10 }}>
          <View style={s.avatarRing}>
            <View style={s.avatar}>
              <Pressable accessibilityLabel={t("Xem ảnh đại diện")} onPress={() => setViewing(isFizz ? IMG.fizzAvatar : IMG.avatar)} style={{ flex: 1 }}>
                <Image source={isFizz ? IMG.fizzAvatar : IMG.avatar} style={{ width: "100%", height: "100%", borderRadius: 999 }} accessibilityLabel={t("Ảnh đại diện")} />
              </Pressable>
            </View>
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

        <ProgressStats />

        <View>
          <T f="dispSB" style={{ marginBottom: 12, fontSize: 24, lineHeight: 28 }}>
            {t("Hoạt động tuần này")}
          </T>
          <View style={s.chart}>
            <Holes style={{ left: 8, right: 8, top: 6, height: 6 }} />
            <Holes style={{ left: 8, right: 8, bottom: 6, height: 6 }} />
            <View style={{ height: 96, flexDirection: "row", gap: 6 }} accessibilityRole="image" accessibilityLabel={t("Biểu đồ thời gian học 7 ngày gần nhất")}>
              {week.map((h, i) => (
                <View key={i} style={{ flex: 1, justifyContent: "flex-end", borderRadius: 2, backgroundColor: C.cream, paddingHorizontal: 8, paddingBottom: 6 }}>
                  <View style={{ height: `${h}%`, backgroundColor: i === today ? C.terra : "#8c4a55" }} />
                </View>
              ))}
            </View>
          </View>
          <View style={{ marginTop: 8, flexDirection: "row", gap: 6, paddingHorizontal: 8 }}>
            {DAYS.map((d, i) => (
              <T key={d} f="sansSB" style={{ flex: 1, textAlign: "center", fontSize: 13, color: i === today ? C.terra : C.plum }}>
                {t(d)}
              </T>
            ))}
          </View>
        </View>

        <View style={s.group}>
          {rows.map(({ Icon, label, value, href, flame }, i) => {
            const inner = (
              <>
                <Icon size={20} color={flame ? C.terra : C.plum} fill={flame ? C.terra : "none"} />
                <T f="sansM" style={{ flex: 1 }}>
                  {label}
                </T>
                <T f="dispSB" style={{ fontSize: 18, color: C.terra }}>
                  {value}
                </T>
                {href ? <ChevronRight size={18} color={C.plum} /> : <View style={{ width: 18 }} />}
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
            <Settings size={20} color={C.plum} />
            <T f="sansM" style={{ flex: 1 }}>
              {t("Cài đặt học tập")}
            </T>
            <ChevronRight size={18} color={C.plum} />
          </Press>
          <Press
            onPress={() => {
              logout();
              go("/welcome", { reset: true });
            }}
            style={[s.row, s.divider]}
          >
            <LogOut size={20} color={C.terra} />
            <T f="sansM" style={{ flex: 1, color: C.terra }}>
              {t("Đăng xuất")}
            </T>
          </Press>
        </View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  avatarRing: { width: 104, height: 104, borderRadius: 52, backgroundColor: C.cream, padding: 4 },
  avatar: { flex: 1, borderRadius: 999, backgroundColor: C.plum, padding: 5 },
  chart: { borderRadius: 8, backgroundColor: C.plum, paddingHorizontal: 8, paddingVertical: 16 },
  group: { borderRadius: 14, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, paddingHorizontal: 16 },
  row: { minHeight: 56, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12 },
  divider: { borderTopWidth: 1, borderTopColor: C.line },
});
