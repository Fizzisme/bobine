import { Image, View } from "react-native";
import { ChevronLeft, Film as FilmIcon, Play, Video } from "lucide-react-native";
import { C, IMG, RATIO } from "../theme";
import { Body, Film, Header, IconBtn, Press, Ribbon, Speak, T, TChip, clamp, useVW } from "../components/ui";
import { fmtTime, useStore } from "../lib/store";
import { useBack, useGo } from "../lib/nav";
import { t } from "../lib/i18n";

export default function WordDetailScreen({ route }) {
  const id = route.params?.id;
  const go = useGo();
  const goBack = useBack();
  const { vw } = useVW();
  const { saved } = useStore();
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
      <Body contentStyle={{ gap: 10, paddingTop: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <T f="dispB" style={{ fontSize: titleSize, lineHeight: titleSize * (long ? 1.05 : 1.0) }}>
              {item.text}
            </T>
            <View style={{ marginTop: 6, flexDirection: "row", alignItems: "center", gap: 12 }}>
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

        <Film variant="h" source={item.thumb} imgH={158} style={{ marginTop: 4 }} />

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

        <View style={{ flex: 1, minHeight: 8 }} />
        <Ribbon variant="replay" onPress={() => go(`/watch/${item.videoId}?t=${item.time}`)} style={{ height: 56 }} textStyle={{ fontSize: 24, textTransform: "none" }}>
          <FilmIcon size={24} color={C.cream} />
          {t("Xem lại ở {time}", { time: fmtTime(item.time) })}
          <Play size={20} color={C.cream} fill={C.cream} />
        </Ribbon>
      </Body>
    </View>
  );
}
