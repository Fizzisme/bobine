import { Image, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { ChevronRight, Flame, MessagesSquare, Play } from "lucide-react-native";
import { C, IMG, RATIO } from "../theme";
import { Dur, Film, Header, NotifBell, Perf, Press, T, TChip, Ticket } from "../components/ui";
import { TOPIC_ICON } from "../components/icons";
import { LEVELS, TOPICS, VIDEOS, getVideo } from "../lib/data";
import { fmtTime, useStore } from "../lib/store";
import { useGo } from "../lib/nav";
import { t } from "../lib/i18n";

export default function HomeScreen() {
  const go = useGo();
  const { width } = useWindowDimensions();
  const { user, lastVideo, progress, level, interests, dueCards, streak, showStreak } = useStore();
  const hero = getVideo(lastVideo) ?? VIDEOS[0];
  const tm = progress[hero.id] ?? 0;
  const pct = Math.min(100, (tm / hero.duration) * 100);
  const due = dueCards.length;

  const dist = (l) => Math.abs(LEVELS.indexOf(l) - LEVELS.indexOf(level));
  const picks = VIDEOS.filter((v) => !user || v.id !== hero.id).sort((a, b) => Number(interests.includes(b.topic)) - Number(interests.includes(a.topic)) || dist(a.level) - dist(b.level));
  const cardW = Math.min(270, Math.min(width, 430) * 0.72);

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 40 }}>
      <Header logoH={44} tag={false}>
        <NotifBell />
      </Header>

      <View style={{ gap: 36, paddingHorizontal: 16, paddingTop: 16 }}>
        {user ? (
          <>
            {/* greeting */}
            <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
              <T f="dispB" style={{ flex: 1, fontSize: 34, lineHeight: 39 }}>
                {t("Chào {name},\n", { name: user.name })}
                <T f="dispB" style={{ color: C.terra, fontSize: 34 }}>
                  {t("xem gì hôm nay?")}
                </T>
              </T>
              <Press onPress={showStreak} accessibilityLabel={t("Chuỗi {n} ngày liên tiếp", { n: streak.count })} style={s.streak}>
                <Flame size={16} color={C.terra} fill={C.terra} />
                <T f="dispSB" style={{ fontSize: 16 }}>
                  {t("{n} ngày", { n: streak.count })}
                </T>
              </Press>
            </View>

            {/* today: continue watching + daily review */}
            <View style={{ marginTop: -12, gap: 16 }}>
              <View accessibilityLabel={t("Xem tiếp")} style={s.card}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
                  <Press onPress={() => go(`/watch/${hero.id}`)} accessibilityLabel={t("Xem tiếp {title}", { title: hero.title })} style={{ width: 132, alignSelf: "flex-start" }}>
                    <Film variant="l" source={hero.img} imgH={74}>
                      <Dur>{fmtTime(hero.duration)}</Dur>
                    </Film>
                  </Press>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <T f="dispSB" style={{ fontSize: 20, lineHeight: 24 }}>
                      {hero.title}
                    </T>
                    <T style={{ marginTop: 6, fontSize: 13, color: C.plumMute }}>{t("Còn {time}", { time: fmtTime(Math.max(0, hero.duration - tm)) })}</T>
                  </View>
                </View>
                <View style={{ marginTop: 16, flexDirection: "row", alignItems: "center", gap: 16 }}>
                  <View style={s.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(pct) }}>
                    <View style={[s.fill, { width: `${pct}%` }]} />
                  </View>
                  <Press onPress={() => go(`/watch/${hero.id}`)} style={s.cont}>
                    <Play size={16} color={C.cream} fill={C.cream} />
                    <T f="dispSB" style={{ fontSize: 18, color: C.cream }}>
                      {t("Tiếp tục")}
                    </T>
                  </Press>
                </View>
              </View>

              {/* daily review ticket */}
              <Press onPress={() => go(due ? "/flashcards" : "/notebook")}>
                <Ticket style={s.ticket}>
                  <T f="dispB" style={{ fontSize: 46, lineHeight: 50, color: C.cream }}>
                    {due}
                  </T>
                  <T f="dispSB" style={{ fontSize: 18, lineHeight: 22, color: C.cream, textTransform: "uppercase" }}>
                    {due ? t("Thẻ cần ôn\nhôm nay") : t("Đã ôn xong\nhôm nay")}
                  </T>
                  <View style={s.ticketCta}>
                    <T f="dispSB" style={{ fontSize: 18, color: C.cream }}>
                      {due ? t("Ôn ngay") : t("Sổ từ")}
                    </T>
                    <ChevronRight size={18} color={C.cream} />
                  </View>
                </Ticket>
              </Press>
            </View>
          </>
        ) : (
          /* guest: pitch + login / start */
          <View accessibilityLabel={t("Giới thiệu")} style={s.pitch}>
            <Perf />
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingBottom: 16, paddingTop: 14 }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <T f="dispB" style={{ fontSize: 32, lineHeight: 34, textTransform: "uppercase" }}>
                  {t("Học tiếng Anh\n")}
                  <T f="dispB" style={{ fontSize: 32, color: C.terra }}>
                    {t("qua phim")}
                  </T>
                </T>
                <T style={{ marginTop: 6, fontSize: 13.5, color: C.plum2 }}>{t("Xem video thật, chạm vào từ để tra nghĩa, lưu lại và ôn bằng flashcard.")}</T>
              </View>
              <Image source={IMG.mascotCheer} style={{ width: 72, height: 72 / RATIO.mascotCheer }} resizeMode="contain" />
            </View>
            <View style={{ flexDirection: "row", gap: 10, paddingHorizontal: 16, paddingBottom: 16 }}>
              <Press onPress={() => go("/login")} style={[s.pitchBtn, { backgroundColor: C.terra }]}>
                <T f="dispSB" style={{ fontSize: 20, color: C.cream }}>
                  {t("Đăng nhập")}
                </T>
              </Press>
              <Press onPress={() => go("/explore")} style={[s.pitchBtn, { borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper }]}>
                <T f="dispSB" style={{ fontSize: 20 }}>
                  {t("Xem thử")}
                </T>
              </Press>
            </View>
          </View>
        )}

        {/* topics */}
        <View accessibilityLabel={t("Chủ đề")}>
          <T f="dispB" style={{ marginBottom: 16, fontSize: 26, lineHeight: 30 }}>
            {t("Chủ đề hằng ngày")}
          </T>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
            {TOPICS.map((topic) => {
              const Icon = TOPIC_ICON[topic] ?? MessagesSquare;
              const n = VIDEOS.filter((v) => v.topic === topic).length;
              return (
                <Press key={topic} onPress={() => go(`/explore?topic=${encodeURIComponent(topic)}`)} style={[s.topic, { width: (Math.min(width, 430) - 32 - 12) / 2 }]}>
                  <View style={s.topicIcon}>
                    <Icon size={20} color={C.plum} />
                  </View>
                  <View style={{ minWidth: 0, flexShrink: 1 }}>
                    <T f="dispSB" style={{ fontSize: 18, lineHeight: 22 }}>
                      {t(topic)}
                    </T>
                    <T style={{ marginTop: 4, fontSize: 12.5, color: C.plumMute }}>{t("{n} video", { n })}</T>
                  </View>
                </Press>
              );
            })}
          </View>
        </View>

        {/* for you */}
        <View accessibilityLabel={t("Dành cho bạn")}>
          <View style={{ marginBottom: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <T f="dispB" style={{ fontSize: 26, lineHeight: 30 }}>
              {t("Dành cho bạn")}
            </T>
            <Press onPress={() => go("/explore")} style={{ flexDirection: "row", alignItems: "center" }}>
              <T f="sansSB" style={{ fontSize: 14, color: C.terra }}>
                {t("Xem tất cả")}
              </T>
              <ChevronRight size={16} color={C.terra} />
            </Press>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={cardW + 16} decelerationRate="fast" style={{ marginHorizontal: -16 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 16 }}>
            {picks.map((v) => (
              <Press key={v.id} onPress={() => go(`/watch/${v.id}`)} style={{ width: cardW }}>
                <View style={{ aspectRatio: 16 / 9 }}>
                  <Image source={{ uri: v.img }} style={{ width: "100%", height: "100%", borderRadius: 12 }} resizeMode="cover" />
                  <Dur>{fmtTime(v.duration)}</Dur>
                </View>
                <View style={{ marginTop: 12, flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
                  <T f="dispSB" style={{ flex: 1, fontSize: 18, lineHeight: 22 }}>
                    {v.title}
                  </T>
                  <TChip>{v.level}</TChip>
                </View>
                <T numberOfLines={2} style={{ marginTop: 6, fontSize: 13, lineHeight: 21, color: C.plum2 }}>
                  {v.desc}
                </T>
              </Press>
            ))}
          </ScrollView>
        </View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  streak: { marginBottom: 4, flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 10, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, paddingHorizontal: 10, paddingVertical: 4 },
  card: { borderRadius: 14, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, padding: 16 },
  track: { flex: 1, height: 6, borderRadius: 3, backgroundColor: C.line, overflow: "hidden" },
  fill: { position: "absolute", left: 0, top: 0, bottom: 0, borderRadius: 3, backgroundColor: C.terra },
  cont: { height: 40, flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 12, backgroundColor: C.terra, paddingHorizontal: 16 },
  ticket: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: C.terra, paddingVertical: 20, paddingLeft: 28, paddingRight: 24 },
  ticketCta: { marginLeft: "auto", height: 40, flexDirection: "row", alignItems: "center", gap: 2, borderLeftWidth: 2, borderStyle: "dashed", borderLeftColor: "rgba(254,242,226,0.5)", paddingLeft: 16 },
  pitch: { overflow: "hidden", borderRadius: 14, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.peach2 },
  pitchBtn: { height: 44, flex: 1, alignItems: "center", justifyContent: "center", borderRadius: 12 },
  topic: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 14, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, paddingHorizontal: 12, paddingVertical: 16 },
  topicIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.peach, alignItems: "center", justifyContent: "center" },
});
