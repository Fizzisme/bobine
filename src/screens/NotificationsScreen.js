import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { C, IMG, RATIO } from "../theme";
import { Body, Dur, Film, Header, Holes, IconBtn, NotifBell, Pop, Press, PulseDot, T, TChip, Ticket, clamp, useVW } from "../components/ui";
import LoginPrompt from "../components/LoginPrompt";
import { NOTIF_TABS, useNotifications } from "../lib/notifications";
import { fmtSaved, fmtTime, useStore } from "../lib/store";
import { useBack, useGo } from "../lib/nav";
import { t } from "../lib/i18n";

const isToday = (ts) => new Date(ts).toDateString() === new Date().toDateString();

export default function NotificationsScreen() {
  const back = useBack();
  const { vw } = useVW();
  const { user } = useStore();
  const { items, unread, markAllRead } = useNotifications();
  const [tab, setTab] = useState("all");

  if (!user) return <LoginPrompt title={t("Thông báo")} body={t("Đăng nhập để nhận nhắc ôn từ và gợi ý video hợp với bạn.")} />;

  const title = clamp(40, vw(14), 54);
  const shown = tab === "all" ? items : items.filter((n) => n.kind === tab);
  const unreadIn = (id) => items.filter((n) => !n.read && (id === "all" || n.kind === id)).length;
  const groups = [
    { label: t("Hôm nay"), list: shown.filter((n) => isToday(n.at)) },
    { label: t("Trước đó"), list: shown.filter((n) => !isToday(n.at)) },
  ].filter((g) => g.list.length);

  return (
    <View style={{ flex: 1 }}>
      <Header
        left={
          <IconBtn accessibilityLabel={t("Quay lại")} onPress={back} style={{ marginLeft: -8, marginRight: -6 }}>
            <ChevronLeft size={24} color={C.plum} />
          </IconBtn>
        }
      >
        <NotifBell active />
      </Header>

      <Body contentStyle={{ paddingTop: 14, gap: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 12 }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <T f="dispB" style={{ fontSize: title, lineHeight: title * 1.08 }}>
              {t("THÔNG BÁO")}
            </T>
            <T style={{ fontSize: 14, color: C.plum2 }}>{unread ? t("Bạn có {n} thông báo chưa đọc.", { n: unread }) : t("Bạn đã xem hết thông báo.")}</T>
          </View>
          {unread > 0 && (
            <Press onPress={() => markAllRead(items.map((n) => n.id))} style={{ paddingVertical: 6 }}>
              <T f="sansSB" style={{ fontSize: 14, color: C.terra }}>
                {t("Đọc hết")}
              </T>
            </Press>
          )}
        </View>

        {/* category filter, drawn as a film strip like the Sổ từ tabs */}
        <View accessibilityRole="tablist" accessibilityLabel={t("Loại thông báo")} style={s.strip}>
          <Holes style={{ left: 8, right: 8, top: 4, height: 6 }} />
          <Holes style={{ left: 8, right: 8, bottom: 4, height: 6 }} />
          <View style={{ flexDirection: "row", gap: 2 }}>
            {NOTIF_TABS.map((tb) => {
              const on = tab === tb.id;
              const n = unreadIn(tb.id);
              return (
                <Press
                  key={tb.id}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={n ? t("{label}, {n} chưa đọc", { label: t(tb.label), n }) : t(tb.label)}
                  onPress={() => setTab(tb.id)}
                  style={[s.tab, { backgroundColor: on ? C.terra : C.cream }]}
                >
                  <T f="dispSB" style={{ fontSize: 18, color: on ? C.cream : C.plum }}>
                    {t(tb.label)}
                  </T>
                  {n > 0 && (
                    <View style={[s.count, { backgroundColor: on ? C.cream : C.terra }]}>
                      <T f="dispSB" style={{ fontSize: 12, lineHeight: 17, color: on ? C.terra : C.cream }}>
                        {n}
                      </T>
                    </View>
                  )}
                </Press>
              );
            })}
          </View>
        </View>

        {groups.length ? (
          groups.map((g) => (
            <Pop key={`${tab}-${g.label}`} k={tab} style={{ gap: 12, marginTop: 4 }}>
              <T f="dispSB" style={{ fontSize: 20, lineHeight: 24 }}>
                {g.label}
              </T>
              {g.list.map((n) => (
                <Notice key={n.id} n={n} />
              ))}
            </Pop>
          ))
        ) : (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingBottom: 40 }}>
            <Image source={IMG.mascotPeek} style={{ width: 64, height: 64 / RATIO.mascotPeek, marginBottom: 8 }} resizeMode="contain" />
            <T f="dispSB" style={{ fontSize: 20 }}>
              {t("Chưa có thông báo nào")}
            </T>
            <T style={{ fontSize: 14, color: C.plumMute, textAlign: "center" }}>{t("Khi có thẻ cần ôn hay video hợp gu, Bobine sẽ báo bạn nhé.")}</T>
          </View>
        )}
      </Body>
    </View>
  );
}

/** One notification. Unread = peach card with a terra frame and dot; read = plain paper card with muted text. */
function Notice({ n }) {
  const go = useGo();
  const { markRead } = useNotifications();
  const review = n.kind === "review";
  const bg = n.read ? C.paper : C.peach2;
  const title = !review ? n.video.title : n.past ? t("{n} thẻ đến hạn ôn", { n: n.count }) : t("Hôm nay có {n} thẻ cần ôn", { n: n.count });
  const open = () => {
    markRead(n.id);
    go(n.href);
  };

  return (
    <Press
      onPress={open}
      accessibilityLabel={`${n.read ? "" : `${t("Chưa đọc")}. `}${title}`}
      style={[s.card, n.read ? s.read : s.unread]}
    >
      {!n.read && <PulseDot style={s.dot} />}

      {review ? (
        <Ticket notch={bg} r={6} style={[s.miniTicket, { backgroundColor: n.read ? C.plum2 : C.terra }]}>
          <T f="dispB" style={{ fontSize: 26, lineHeight: 30, color: C.cream }}>
            {n.count}
          </T>
          <T f="dispSB" style={{ fontSize: 11, lineHeight: 13, color: C.cream, textTransform: "uppercase" }}>
            {t("thẻ")}
          </T>
        </Ticket>
      ) : (
        <View style={{ width: 104, opacity: n.read ? 0.75 : 1 }}>
          <Film variant="l" source={n.video.img} imgH={58}>
            <Dur small>{fmtTime(n.video.duration)}</Dur>
          </Film>
        </View>
      )}

      <View style={{ flex: 1, minWidth: 0 }}>
        <T f="sansSB" style={{ fontSize: 12, letterSpacing: 0.4, color: n.read ? C.plumMute : C.terra, textTransform: "uppercase" }}>
          {review ? t("Ôn từ vựng") : t("Có thể bạn sẽ thích")}
        </T>
        <T f="dispSB" numberOfLines={2} style={{ marginTop: 2, paddingRight: 14, fontSize: 18, lineHeight: 22, color: n.read ? C.plum2 : C.plum }}>
          {title}
        </T>
        {review ? (
          <T style={{ marginTop: 2, fontSize: 13.5, color: n.read ? C.plumMute : C.plum2 }}>{n.past ? t("Thẻ nào chưa ôn vẫn đang chờ bạn đó.") : t("Vào ôn ngay kẻo quên từ mới nhé!")}</T>
        ) : (
          <View style={{ marginTop: 4, flexDirection: "row", alignItems: "center", gap: 6 }}>
            <TChip style={n.read && { backgroundColor: C.cream2 }}>{n.video.level}</TChip>
            <T numberOfLines={1} style={{ flexShrink: 1, fontSize: 13, color: C.plumMute }}>
              {t(n.video.topic)}
            </T>
          </View>
        )}
        <View style={{ marginTop: 8, flexDirection: "row", alignItems: "center" }}>
          <T style={{ flex: 1, fontSize: 12.5, color: C.plumMute }}>{fmtSaved(n.at)}</T>
          <T f="sansSB" style={{ fontSize: 14, color: C.terra }}>
            {review ? t("Ôn ngay") : t("Xem ngay")}
          </T>
          <ChevronRight size={16} color={C.terra} />
        </View>
      </View>
    </Press>
  );
}

const s = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "flex-start", gap: 12, borderRadius: 14, padding: 14 },
  unread: { borderWidth: 2, borderColor: C.terra, backgroundColor: C.peach2 },
  read: { borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper },
  dot: { position: "absolute", top: 12, right: 12 },
  strip: { borderRadius: 4, backgroundColor: C.plum, paddingHorizontal: 4, paddingVertical: 14 },
  tab: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 7 },
  count: { minWidth: 20, height: 18, borderRadius: 9, paddingHorizontal: 5, alignItems: "center", justifyContent: "center" },
  miniTicket: { width: 64, height: 64, borderRadius: 8, alignItems: "center", justifyContent: "center" },
});
