import { useEffect, useState } from "react";
import { Image, ScrollView, View } from "react-native";
import { CirclePlay, Search } from "lucide-react-native";
import { C, IMG, RATIO } from "../theme";
import { Body, Dur, Film, Header, NotifBell, Press, SearchField, T, TChip } from "../components/ui";
import { TOPICS, VIDEOS, normalize } from "../lib/data";
import { fmtTime, useStore } from "../lib/store";
import { useGo } from "../lib/nav";
import { t } from "../lib/i18n";

const FILTERS = ["Tất cả", ...TOPICS];

export default function ExploreScreen({ route }) {
  const go = useGo();
  const { dueCards } = useStore();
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
    const hay = normalize(`${v.title}${v.desc}${v.level}${v.topic}${v.lines.map((l) => l.en).join("")}`.replace(/\s+/g, ""));
    return hay.includes(term);
  });
  const [first, ...others] = list;

  return (
    <View style={{ flex: 1 }}>
      <Header logoH={36}>
        <NotifBell count={dueCards.length} />
      </Header>
      <Body contentStyle={{ paddingTop: 2 }}>
        <T f="dispB" style={{ fontSize: 40, lineHeight: 42 }}>
          {t("Khám phá video")}
        </T>
        <SearchField value={q} onChange={setQ} placeholder={t("Tìm video, chủ đề, từ vựng…")} icon={<Search size={18} color={C.plumMute} />} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16, flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
          {FILTERS.map((f) => {
            const on = topic === f;
            return (
              <Press
                key={f}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                onPress={() => setTopic(f)}
                style={{ height: 38, justifyContent: "center", borderRadius: 10, borderWidth: 1.5, paddingHorizontal: 16, borderColor: on ? C.terra : C.plum, backgroundColor: on ? C.terra : C.paper }}
              >
                <T f="sansM" style={{ color: on ? C.cream : C.plum }}>
                  {t(f)}
                </T>
              </Press>
            );
          })}
        </ScrollView>

        {first ? (
          <>
            <Press onPress={() => go(`/watch/${first.id}`)}>
              <Film variant="l" source={first.img} imgH={150}>
                <Dur>{fmtTime(first.duration)}</Dur>
              </Film>
              <View style={{ marginTop: 8, flexDirection: "row", alignItems: "center", gap: 8 }}>
                <CirclePlay size={18} fill={C.plum} color={C.cream} />
                <T f="dispSB" numberOfLines={1} style={{ flex: 1, fontSize: 20 }}>
                  {first.title}
                </T>
                <TChip>{first.level}</TChip>
              </View>
              <T style={{ marginTop: 2, fontSize: 13.5, color: C.plum2 }}>{first.desc}</T>
            </Press>
            <View style={{ gap: 12 }}>
              {others.map((v) => (
                <Press key={v.id} onPress={() => go(`/watch/${v.id}`)} style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
                  <View style={{ width: 132 }}>
                    <Image source={{ uri: v.img }} style={{ height: 74, width: "100%", borderRadius: 8 }} resizeMode="cover" />
                    <Dur style={{ right: 6, bottom: 6 }}>{fmtTime(v.duration)}</Dur>
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 6 }}>
                      <T f="dispSB" style={{ flex: 1, fontSize: 17, lineHeight: 21 }}>
                        {v.title}
                      </T>
                      <TChip style={{ height: 20, paddingHorizontal: 6 }} textStyle={{ fontSize: 11.5 }}>
                        {v.level}
                      </TChip>
                    </View>
                    <T style={{ marginTop: 2, fontSize: 12.5, color: C.plum2 }}>{v.desc}</T>
                  </View>
                </Press>
              ))}
            </View>
          </>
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
