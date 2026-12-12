import { useEffect, useRef, useState } from "react";
import { Image, ScrollView, StyleSheet, View } from "react-native";
import { MessagesSquare } from "lucide-react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { C, IMG, RATIO } from "../theme";
import { Body, Dur, FilterChip, Header, HeaderIcons, HelpBtn, Holes, NotifBell, Press, SearchField, T } from "../components/ui";
import { HandIcon, PROFILE_ICON, TOPIC_ICON } from "../components/icons";
import { TOPICS, VIDEOS, normalize } from "../lib/data";
import { fmtTime, useStore } from "../lib/store";
import { useGo } from "../lib/nav";
import { t } from "../lib/i18n";

const FILTERS = ["Tất cả", ...TOPICS];

/** Topic chips in one swipeable row. While there are more to the right, that edge fades out. */
function TopicRow({ topic, onPick }) {
  const x = useRef(0);
  const viewW = useRef(0);
  const contentW = useRef(0);
  const [more, setMore] = useState(false);
  const check = () => setMore(contentW.current - viewW.current - x.current > 4);
  return (
    <View style={{ marginHorizontal: -16 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={(e) => {
          x.current = e.nativeEvent.contentOffset.x;
          check();
        }}
        onLayout={(e) => {
          viewW.current = e.nativeEvent.layout.width;
          check();
        }}
        onContentSizeChange={(w) => {
          contentW.current = w;
          check();
        }}
        accessibilityRole="radiogroup"
        accessibilityLabel={t("Chủ đề")}
        style={{ flexGrow: 0 }}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
      >
        {FILTERS.map((f) => (
          <FilterChip key={f} label={t(f)} on={topic === f} onPress={() => onPick(f)} />
        ))}
      </ScrollView>
      {more && (
        <View pointerEvents="none" style={st.fade}>
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id="topicFade" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor={C.cream} stopOpacity="0" />
                <Stop offset="1" stopColor={C.cream} stopOpacity="1" />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#topicFade)" />
          </Svg>
        </View>
      )}
    </View>
  );
}
// demo names for the CEFR levels, shown next to the code on each video
const LEVEL_NAME = { A1: "Mới bắt đầu", A2: "Sơ cấp", B1: "Trung cấp", B2: "Trên trung cấp", C1: "Nâng cao" };

export default function ExploreScreen({ route }) {
  const go = useGo();
  const { progress, user } = useStore();
  const [q, setQ] = useState("");
  // Trang chủ links here with ?topic=… to pre-select a topic
  const param = route.params?.topic;
  const [topic, setTopic] = useState(param && TOPICS.includes(param) ? param : "Tất cả");
  useEffect(() => {
    if (param !== undefined) setTopic(TOPICS.includes(param) ? param : "Tất cả");
  }, [param]);

  const term = normalize(q.replace(/\s+/g, ""));
  const list = VIDEOS.filter((v) => {
    if (topic !== "Tất cả" && v.topic !== topic) return false;
    if (!term) return true;
    // the topic is searchable by its English name too (what the chips show in English mode)
    const hay = normalize(`${v.title}${v.desc}${v.level}${v.topic}${t(v.topic)}${v.lines.map((l) => l.en).join("")}`.replace(/\s+/g, ""));
    return hay.includes(term);
  });

  return (
    <View style={{ flex: 1 }}>
      <Header logoH={36}>
        <HeaderIcons>
          <HelpBtn />
          {user && <NotifBell />}
        </HeaderIcons>
      </Header>
      <Body contentStyle={{ paddingTop: 2 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <T f="dispB" style={{ flex: 1, fontSize: 40, lineHeight: 42 }}>
            {t("Khám phá video")}
          </T>
          {/* watch history, like YouTube's "History" */}
          <Press onPress={() => go("/history")} accessibilityLabel={t("Video đã xem")} style={st.history}>
            {/* the user's hand-drawn "Video đã xem" icon, faded like an unselected tab */}
            <HandIcon xml={PROFILE_ICON.watched} size={20} />
            <T f="sansSB" style={{ fontSize: 13.5 }}>
              {t("Đã xem")}
            </T>
          </Press>
        </View>
        <SearchField value={q} onChange={setQ} placeholder={t("Tìm video, chủ đề, từ vựng…")} />
        <TopicRow topic={topic} onPick={setTopic} />

        {list.length ? (
          // YouTube-style feed, one Bobine card per video (paper, plum border); the picture sits in a film strip on top
          <View style={{ gap: 16 }}>
            {list.map((v) => {
              const Icon = TOPIC_ICON[v.topic] ?? MessagesSquare;
              const pct = Math.min(100, ((progress[v.id] ?? 0) / v.duration) * 100);
              return (
                <Press key={v.id} noFeedback onPress={() => go(`/watch/${v.id}`)} accessibilityLabel={`${v.title}, ${t(v.topic)}, ${v.level}`} style={({ pressed }) => [st.card, pressed && { opacity: 0.85 }]}>
                  {/* film strip: plum band with sprocket holes above and below the picture */}
                  <View style={st.film}>
                    <Holes style={{ left: 8, right: 8, top: 5, height: 6 }} />
                    <Holes style={{ left: 8, right: 8, bottom: 5, height: 6 }} />
                    <View style={st.thumb}>
                      <Image source={{ uri: v.img }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                      <Dur style={{ bottom: pct > 0 ? 14 : 10 }}>{fmtTime(v.duration)}</Dur>
                      {pct > 0 && (
                        <View style={st.track}>
                          <View style={[st.fill, { width: `${pct}%` }]} />
                        </View>
                      )}
                    </View>
                  </View>
                  <View style={{ paddingHorizontal: 14, paddingTop: 12, paddingBottom: 14, flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
                    <View style={st.avatar}>
                      <Icon size={20} color={C.plum} />
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <T f="dispSB" numberOfLines={2} style={{ fontSize: 20, lineHeight: 25 }}>
                        {v.title}
                      </T>
                      {/* tags: topic (outlined, terra) + level (filled peach), then time left if started */}
                      <View style={{ marginTop: 4, flexDirection: "row", alignItems: "center", gap: 6 }}>
                        <View style={st.topic}>
                          <T f="sansSB" style={{ fontSize: 12.5, color: C.terra }}>
                            {t(v.topic)}
                          </T>
                        </View>
                        <View style={st.level}>
                          <T f="dispSB" style={{ fontSize: 12.5, color: C.plum }}>
                            {`${v.level} · ${t(LEVEL_NAME[v.level])}`}
                          </T>
                        </View>
                        {pct > 0 && (
                          <T numberOfLines={1} style={{ flexShrink: 1, fontSize: 13.5, color: C.plumMute }}>
                            {t("Còn {time}", { time: fmtTime(Math.max(0, v.duration - (progress[v.id] ?? 0))) })}
                          </T>
                        )}
                      </View>
                      <T numberOfLines={2} style={{ marginTop: 4, fontSize: 13.5, lineHeight: 19, color: C.plum2 }}>
                        {v.desc}
                      </T>
                    </View>
                  </View>
                </Press>
              );
            })}
          </View>
        ) : (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <Image source={IMG.mascotPeek} style={{ width: 64, height: 64 / RATIO.mascotPeek, marginBottom: 8 }} resizeMode="contain" />
            <T f="dispSB" style={{ fontSize: 20 }}>
              {t("Không tìm thấy video")}
            </T>
            <T style={{ fontSize: 14, color: C.plumMute }}>{t("Thử từ khoá khác hoặc đổi thể loại nhé.")}</T>
          </View>
        )}
      </Body>
    </View>
  );
}

const st = StyleSheet.create({
  fade: { position: "absolute", top: 0, bottom: 0, right: 0, width: 64 },
  history: { height: 34, flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, borderRadius: 17, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper },
  card: { borderRadius: 14, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, overflow: "hidden" },
  film: { backgroundColor: C.plum, paddingVertical: 17, paddingHorizontal: 7 },
  thumb: { aspectRatio: 16 / 9, borderRadius: 3, backgroundColor: C.plum2, overflow: "hidden" },
  topic: { height: 22, paddingHorizontal: 7, borderRadius: 5, borderWidth: 1.2, borderColor: C.terra, alignItems: "center", justifyContent: "center" },
  level: { height: 22, paddingHorizontal: 7, borderRadius: 5, backgroundColor: C.peach, alignItems: "center", justifyContent: "center" },
  track: { position: "absolute", left: 0, right: 0, bottom: 0, height: 4, backgroundColor: "rgba(254,242,226,0.45)" },
  fill: { position: "absolute", left: 0, top: 0, bottom: 0, backgroundColor: C.terra },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.peach, alignItems: "center", justifyContent: "center" },
});
