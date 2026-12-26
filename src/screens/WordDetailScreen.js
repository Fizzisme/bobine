import { useRef, useState } from "react";
import { Animated, Image, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Star } from "lucide-react-native";
import { C, IMG, RATIO } from "../theme";
import { BackBtn, Body, Header, Press, Speak, T, TChip, clamp, useVW } from "../components/ui";
import Clip from "../components/Clip";
import Contexts from "../components/Contexts";
import MainSwap from "../components/MainSwap";
import { STAGE_LABEL, fmtDue, isDue, srsOf, stageOf } from "../lib/srs";
import { ipaOf } from "../lib/data";
import { useStore } from "../lib/store";
import { useBack, useGo } from "../lib/nav";
import { t } from "../lib/i18n";

export default function WordDetailScreen({ route }) {
  const id = route.params?.id;
  const go = useGo();
  const goBack = useBack();
  const { vw } = useVW();
  const insets = useSafeAreaInsets(); // no tab bar on this page: keep the bottom button clear of the system bar
  const { saved, now, setMainContext } = useStore();
  const item = saved.find((x) => x.id === id);

  // ★ in "Gặp ở video khác": swap the data and play MainSwap right away, on a layer inside the scroll content (so it
  // stays lined up while the page scrolls the main video into view at the same time)
  const layer = useRef(null);
  const scroll = useRef(null);
  const scrollY = useRef(0);
  const mainBox = useRef(null);
  const mainY = useRef(0);
  const [mainH, setMainH] = useState(0); // keeps the box's height while the new Clip mounts (it starts 0 tall), so the page doesn't jump
  const [fx, setFx] = useState(null);
  const pop = useRef(new Animated.Value(1)).current; // main video + chip, bumped when the star lands
  const swapMain = async (ctx, { star, thumb }, done) => {
    if (fx) return;
    const rect = (n) => new Promise((res) => (n ? n.measureInWindow((x, y, w, h) => res({ x, y, w, h })) : res(null)));
    const [base, from, to, land, view] = await Promise.all([rect(layer.current), rect(star), rect(mainBox.current), rect(thumb), rect(scroll.current)]);
    const old = item.thumb;
    setMainContext(item.id, ctx);
    // scroll up only when most of the main video is hidden (else the ★ button would slide away under the star)
    if (to && view && to.y + to.h / 2 < view.y) scroll.current?.scrollTo({ y: Math.max(0, mainY.current - 56), animated: true });
    if (!base || !from || !to || !land) return done();
    const local = (r) => ({ ...r, x: r.x - base.x, y: r.y - base.y });
    setFx({ from: local(from), to: local(to), land: local(land), thumb: old, done });
  };
  const bump = () => {
    pop.setValue(0);
    Animated.spring(pop, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }).start();
  };
  const popStyle = (lo) => ({ transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [lo, 1] }) }] });

  const back = (
    <BackBtn onPress={goBack} />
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

  const long = item.text.length > 9;
  const oneWord = !item.text.includes(" "); // a single word stays on one line, with room for descenders (y, g, p)
  const at = item.kind === "sentence" ? -1 : item.sentence.toLowerCase().indexOf(item.text.toLowerCase());
  const ipa = item.ipa || (item.kind !== "sentence" && ipaOf(item.text)); // older saves have none stored
  const titleSize = long ? clamp(30, vw(8.5), 38) : clamp(42, vw(12), 52);
  const quote = clamp(24, vw(7.6), 30);

  return (
    <View style={{ flex: 1 }}>
      <Header left={back} />
      <Body ref={scroll} onScroll={(e) => (scrollY.current = e.nativeEvent.contentOffset.y)} scrollEventThrottle={32} contentStyle={{ gap: 10, paddingTop: 12, paddingBottom: insets.bottom + 16 }}>
        <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <T f="dispB" tight style={{ fontSize: titleSize, lineHeight: titleSize * (oneWord ? 1.35 : 1.25) }} {...(oneWord && { numberOfLines: 1, adjustsFontSizeToFit: true, minimumFontScale: 0.6 })}>
              {item.text}
            </T>
            <View style={{ marginTop: 20, flexDirection: "row", alignItems: "center", gap: 12 }}>
              {!!ipa && <T style={{ flexShrink: 1, fontSize: oneWord ? 28 : 20 }}>/{ipa}/</T>}
              <Speak text={item.text} />
            </View>
            <View style={{ marginTop: 8, flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
              {item.kind !== "sentence" && (
                <TChip style={{ minHeight: 32, borderRadius: 9, paddingHorizontal: 12 }} textStyle={{ fontSize: 15 }}>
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
            <Animated.View style={[st.mainChip, popStyle(1.35)]}>
              <Star size={13} color={C.cream} fill={C.cream} />
              <T f="dispSB" style={{ fontSize: 13.5, color: C.cream, textTransform: "uppercase" }}>
                {t("Video chính")}
              </T>
            </Animated.View>
          </View>
        )}
        <Animated.View
          ref={mainBox}
          collapsable={false}
          onLayout={(e) => {
            mainY.current = e.nativeEvent.layout.y;
            if (e.nativeEvent.layout.height > mainH) setMainH(e.nativeEvent.layout.height);
          }}
          style={[{ minHeight: mainH }, popStyle(0.94)]}
        >
          <Clip key={`${item.videoId}@${item.time}`} videoId={item.videoId} start={item.time} thumb={item.thumb} onOpenFull={(at) => go(`/watch/${item.videoId}?t=${at}`, { over: true })} />
        </Animated.View>

        {/* the line it was saved from; a saved sentence is that line, already the title of the page */}
        {item.kind !== "sentence" && (
        <View style={{ paddingLeft: 18, paddingRight: 10, paddingTop: 4 }}>
          <T f="dispB" style={{ position: "absolute", top: -8, left: 0, fontSize: 40, color: C.terra }}>
            “
          </T>
          <T f="dispB" style={{ fontSize: quote, lineHeight: quote * 1.2 }}>
            {at >= 0 ? (
              <>
                {item.sentence.slice(0, at)}
                <T f="dispB" style={{ fontSize: quote, backgroundColor: C.peach }}>
                  {/* no padding spaces (the sentence has its own); a short phrase stays on one line so its highlight isn't split */}
                  {long ? item.sentence.slice(at, at + item.text.length) : item.sentence.slice(at, at + item.text.length).replace(/ /g, " ")}
                </T>
                {item.sentence.slice(at + item.text.length)}
              </>
            ) : (
              item.sentence
            )}
          </T>
          <T style={{ marginTop: 4, fontSize: 16 }}>{item.sentenceVi}</T>
        </View>
        )}

        <Contexts key={item.id} item={item} onMakeMain={swapMain} />

        {/* lịch ôn: where this card is in its review schedule */}
        <View accessibilityLabel={t("Lịch ôn")} style={st.card}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: STAGE_DOT[stageOf(item)] }} />
            {/* apricot is too light for text: "Mới" is written in plum, only its dot is apricot */}
            <T f="sansSB" style={{ fontSize: 13, color: stageOf(item) === "new" ? C.plum : STAGE_DOT[stageOf(item)] }}>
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
        <View ref={layer} collapsable={false} pointerEvents="none" style={StyleSheet.absoluteFill}>
          {fx && (
            <MainSwap
              {...fx}
              onStarLand={bump}
              onDone={() => {
                fx.done();
                setFx(null);
              }}
            />
          )}
        </View>
      </Body>
    </View>
  );
}

const STAGE_DOT = { new: C.apricot, learn: C.terra, review: C.plum2, mature: C.ok };
const st = StyleSheet.create({
  mainChip: { flexDirection: "row", alignItems: "center", gap: 4, height: 24, borderRadius: 7, paddingHorizontal: 8, backgroundColor: C.terra },
  card: { borderRadius: 14, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, paddingHorizontal: 14, paddingVertical: 12 },
});
