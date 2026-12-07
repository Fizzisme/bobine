import { Image, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, Film as FilmIcon, Star, Video } from "lucide-react-native";
import { C, IMG, RATIO } from "../theme";
import { Body, Btn, Header, IconBtn, Press, Speak, T, TChip, clamp, useVW } from "../components/ui";
import Clip from "../components/Clip";
import Contexts from "../components/Contexts";
import { STAGE_LABEL, fmtDue, isDue, srsOf, stageOf } from "../lib/srs";
import { fmtTime, useStore } from "../lib/store";
import { useBack, useGo } from "../lib/nav";
import { t } from "../lib/i18n";

export default function WordDetailScreen({ route }) {
  const id = route.params?.id;
  const go = useGo();
  const goBack = useBack();
  const { vw } = useVW();
  const insets = useSafeAreaInsets(); // no tab bar on this page: keep the bottom button clear of the system bar
  const { saved, now } = useStore();
  const item = saved.find((x) => x.id === id);

  const back = (
    <IconBtn accessibilityLabel={t("Quay lại")} onPress={goBack} style={{ marginLeft: -6, width: 30 }}>
      <ChevronLeft size={24} color={C.plum} />
    </IconBtn>
  );

  if (!item)
    return (
      <View style={{ flex: 1 }}>
        <Header left={back} />
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32 }}>
          <Image source={IMG.mascotPeek} style={{ width: 64, height: 64 / RATIO.mascotPeek, marginBottom: 8 }} resizeMode="contain" />
          <T f="dispSB" style={{ fontSize: 20, textAlign: "center" }}>
            {t("Mục này không còn trong Sổ từ")}
          </T>
          <Press onPress={() => go("/notebook")} style={{ marginTop: 12 }}>
            <T f="sansSB" style={{ color: C.terra }}>
              {t("Về Sổ từ")}
            </T>
          </Press>
        </View>
      </View>
    );

  const long = item.text.length > 12;
  const at = item.kind === "sentence" ? -1 : item.sentence.toLowerCase().indexOf(item.text.toLowerCase());
  const titleSize = long ? clamp(32, vw(10), 44) : clamp(60, vw(21), 84);
  const quote = clamp(24, vw(7.6), 30);

  return (
    <View style={{ flex: 1 }}>
      <Header left={back}>
        <Press onPress={() => go("/explore")} accessibilityLabel={t("Khám phá video")} style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }}>
          <Video size={24} color={C.plum} />
        </Press>
      </Header>
      <Body contentStyle={{ gap: 10, paddingTop: 12, paddingBottom: insets.bottom + 16 }}>
        <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <T f="dispB" tight style={{ fontSize: titleSize, lineHeight: titleSize * 1.1 }}>
              {item.text}
            </T>
            <View style={{ marginTop: 14, flexDirection: "row", alignItems: "center", gap: 12 }}>
              {item.ipa && <T style={{ fontSize: 28 }}>/{item.ipa}/</T>}
              <Speak text={item.text} />
            </View>
            <View style={{ marginTop: 8, flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
              {item.kind !== "sentence" && (
                <TChip style={{ height: 32, borderRadius: 9, paddingHorizontal: 12 }} textStyle={{ fontSize: 15 }}>
                  {t(item.pos ?? (item.kind === "phrase" ? "Cụm từ" : "Từ"))}
                </TChip>
              )}
              <T f="sansM" style={{ fontSize: 26, lineHeight: 32 }}>
                {item.vi}
              </T>
            </View>
          </View>
          <Image source={IMG.mascotCheer} style={{ marginTop: 28, width: 76, height: 76 / RATIO.mascotCheer }} resizeMode="contain" />
        </View>

        {/* main line: the one the flashcard plays (another kept context can take its place, see Contexts) */}
        {item.kind !== "sentence" && (
          <View style={{ marginTop: 4, flexDirection: "row", alignItems: "center", gap: 8 }}>
            <View style={st.mainChip}>
              <Star size={13} color={C.cream} fill={C.cream} />
              <T f="dispSB" style={{ fontSize: 13.5, color: C.cream, textTransform: "uppercase" }}>
                {t("Video chính")}
              </T>
            </View>
            <T style={{ flex: 1, fontSize: 12.5, color: C.plumMute }} numberOfLines={1}>
              {t("Dùng khi ôn Flashcard")}
            </T>
          </View>
        )}
        <Clip key={`${item.videoId}@${item.time}`} videoId={item.videoId} start={item.time} thumb={item.thumb} />

        <View style={{ paddingLeft: 18, paddingRight: 10, paddingTop: 4 }}>
          <T f="dispB" style={{ position: "absolute", top: -8, left: 0, fontSize: 40, color: C.terra }}>
            “
          </T>
          <T f="dispB" style={{ fontSize: quote, lineHeight: quote * 1.2 }}>
            {at >= 0 ? (
              <>
                {item.sentence.slice(0, at)}
                <T f="dispB" style={{ fontSize: quote, backgroundColor: C.peach }}>
                  {` ${item.sentence.slice(at, at + item.text.length)} `}
                </T>
                {item.sentence.slice(at + item.text.length)}
              </>
            ) : (
              item.sentence
            )}
          </T>
          <T style={{ marginTop: 4, fontSize: 16 }}>{item.sentenceVi}</T>
        </View>

        <Contexts key={item.id} item={item} />

        {/* lịch ôn: where this card is in its review schedule */}
        <View accessibilityLabel={t("Lịch ôn")} style={st.card}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: STAGE_DOT[stageOf(item)] }} />
            <T f="sansSB" style={{ fontSize: 13, color: STAGE_DOT[stageOf(item)] }}>
              {t(STAGE_LABEL[stageOf(item)])}
            </T>
          </View>
          <View style={{ marginTop: 8, flexDirection: "row" }}>
            {[
              [t("Lần ôn tới"), fmtDue(item, now)],
              [t("Đã ôn"), t("{n} lần", { n: srsOf(item).reps })],
              [t("Đã quên"), t("{n} lần", { n: srsOf(item).lapses })],
            ].map(([k, v], i) => (
              <View key={k} style={[{ flex: 1, paddingHorizontal: 10 }, i > 0 && { borderLeftWidth: 1, borderLeftColor: C.line }, i === 0 && { paddingLeft: 0 }]}>
                <T style={{ fontSize: 12, color: C.plumMute }}>{k}</T>
                <T f="dispSB" style={{ fontSize: 18, color: i === 0 && isDue(item, now) ? C.terra : C.plum }}>
                  {v}
                </T>
              </View>
            ))}
          </View>
        </View>

        {/* the clip above is just this line; this opens the whole video, already at this line */}
        <View style={{ flex: 1, minHeight: 8 }} />
        <Btn v="out" block onPress={() => go(`/watch/${item.videoId}?t=${item.time}`)} style={{ gap: 8 }} textStyle={{ fontSize: 19 }}>
          <FilmIcon size={20} color={C.plum} />
          {t("Xem cả video từ {time}", { time: fmtTime(item.time) })}
        </Btn>

      </Body>
    </View>
  );
}

const STAGE_DOT = { new: C.apricot, learn: C.terra, review: C.plum2, mature: C.ok };
const st = StyleSheet.create({
  mainChip: { flexDirection: "row", alignItems: "center", gap: 4, height: 24, borderRadius: 7, paddingHorizontal: 8, backgroundColor: C.terra },
  card: { borderRadius: 14, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, paddingHorizontal: 14, paddingVertical: 12 },
});
