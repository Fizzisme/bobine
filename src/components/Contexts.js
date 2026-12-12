import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Image, StyleSheet, View } from "react-native";
import { Play, Star } from "lucide-react-native";
import { SvgXml } from "react-native-svg";
import { C, IMG, RATIO } from "../theme";
import { NAV_ICON } from "./icons";
import { Press, T } from "./ui";
import Clip from "./Clip";
import { contextsOf } from "../lib/data";
import { fmtTime, useStore } from "../lib/store";
import { useGo } from "../lib/nav";
import { t } from "../lib/i18n";

const SUGGEST = 2; // suggested lines shown at a time (saved ones are all shown)
const GOAL = 4; // contexts that make a word stick (the meter's full mark)

/**
 * "Gặp ở video khác" on a notebook item's page.
 * - "Ngữ cảnh đã lưu": every extra line the learner kept with the item, as many as they like, in the order kept. Each
 *   can become the main line (★ — the one on top of the page and on the flashcard) or be dropped (bookmark).
 * - "Gợi ý": up to 2 other lines, in any video, that use the same word; + keeps one, and the next suggestion moves up.
 * Tap a row to open its line as a Clip right under it (one open at a time; it plays once by itself).
 * The meter counts the kept contexts (main line + extra ones), lit up to 4.
 * `onMakeMain(ctx, { star, thumb }, done)`: the page plays the swap (star flies up, old main shrinks into this row) and calls
 * `done()` once the old main has landed, which flashes the row it landed in.
 */
export default function Contexts({ item, onMakeMain }) {
  const go = useGo();
  const hits = useMemo(() => contextsOf(item), [item]);
  const [open, setOpen] = useState(null);
  const [glow, setGlow] = useState(null); // row key the old main just landed in
  const nodes = useRef({}); // row key -> { star, thumb } for the swap animation
  const { addContext, removeContext, setMainContext, showToast } = useStore();
  if (item.kind === "sentence") return null;

  const mine = hits.filter((h) => h.mine);
  const ideas = hits.filter((h) => !h.mine).slice(0, SUGGEST);
  const kept = 1 + mine.length;
  const lit = Math.min(GOAL, kept);
  const ctxOfHit = (h) => ({ videoId: h.video.id, time: h.line.t });

  const keep = (h) => {
    addContext(item.id, ctxOfHit(h));
    showToast(t("Đã thêm ngữ cảnh thứ {n} cho “{w}”", { n: kept + 1, w: item.text }));
  };
  const drop = (h) => {
    const ctx = ctxOfHit(h);
    removeContext(item.id, ctx);
    showToast(t("Đã bỏ ngữ cảnh này khỏi “{w}”", { w: item.text }), () => addContext(item.id, ctx));
  };
  const makeMain = (h) => {
    const was = `${item.videoId}@${item.time}`; // after the swap the old main sits in this row
    const toast = () => showToast(t("Đã đặt làm video chính. Flashcard sẽ dùng câu này."));
    setOpen(null);
    if (onMakeMain) onMakeMain(ctxOfHit(h), nodes.current[`${h.video.id}@${h.line.t}`] ?? {}, () => (setGlow(was), toast()));
    else (setMainContext(item.id, ctxOfHit(h)), toast());
  };

  const row = (h, i) => {
    const k = `${h.video.id}@${h.line.t}`;
    const on = open === k;
    const { en } = h.line;
    return (
      <View key={k} style={i > 0 && s.divider}>
        {glow === k && <Glow onEnd={() => setGlow(null)} />}
        <View style={s.row}>
          <Press accessibilityLabel={`${h.video.title}, ${fmtTime(h.line.t)}: ${en}`} accessibilityState={{ expanded: on }} onPress={() => setOpen(on ? null : k)} style={s.rowMain}>
            <View ref={(r) => ((nodes.current[k] ??= {}).thumb = r)} collapsable={false} style={s.thumb}>
              <Image source={{ uri: h.video.img }} style={StyleSheet.absoluteFill} resizeMode="cover" />
              <View style={s.play}>
                <Play size={12} color={C.cream} fill={C.cream} />
              </View>
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <T f="sansSB" numberOfLines={1} style={{ fontSize: 12, color: h.other ? C.terra : C.plumMute }}>
                {h.other ? h.video.title : t("Cùng video này")} · {fmtTime(h.line.t)}
              </T>
              <T f="sansM" style={{ fontSize: 15, lineHeight: 21 }}>
                {h.at < 0 ? (
                  en
                ) : (
                  <>
                    {en.slice(0, h.at)}
                    <T f="sansB" style={{ fontSize: 15, backgroundColor: C.peach }}>
                      {en.slice(h.at, h.at + h.len)}
                    </T>
                    {en.slice(h.at + h.len)}
                  </>
                )}
              </T>
              <T style={{ fontSize: 13, lineHeight: 18, color: C.plumMute }}>{h.line.vi}</T>
            </View>
          </Press>
          {h.mine ? (
            // ★ on top, "bỏ" at the bottom of the row: far enough apart that one is not hit for the other
            <View style={{ alignSelf: "stretch", justifyContent: "space-between", gap: 14 }}>
              <Press ref={(r) => ((nodes.current[k] ??= {}).star = r)} accessibilityLabel={t("Đặt làm video chính")} onPress={() => makeMain(h)} hitSlop={4} style={s.act}>
                <Star size={17} color={C.terra} />
              </Press>
              <Press accessibilityLabel={t("Bỏ ngữ cảnh này")} accessibilityState={{ selected: true }} onPress={() => drop(h)} hitSlop={4} style={[s.act, { borderWidth: 0 }]}>
                <SvgXml xml={NAV_ICON.save.on} width={22} height={22} />
              </Press>
            </View>
          ) : (
            <Press accessibilityLabel={t("Lưu thêm ngữ cảnh này")} onPress={() => keep(h)} hitSlop={6} style={[s.act, { backgroundColor: C.peach2, borderWidth: 0 }]}>
              <SvgXml xml={NAV_ICON.save.off} width={22} height={22} />
            </Press>
          )}
        </View>
        {on && <Clip videoId={h.video.id} start={h.line.t} thumb={h.video.img} autoPlay onOpenFull={(at) => go(`/watch/${h.video.id}?t=${at}`, { over: true })} style={{ marginBottom: 12 }} />}
      </View>
    );
  };

  return (
    <View accessibilityLabel={t("Gặp ở video khác")} style={{ marginTop: 8, gap: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" }}>
        <T f="dispSB" style={{ fontSize: 19, textTransform: "uppercase" }}>
          {t("Gặp ở video khác")}
        </T>
        <T f="sansM" style={{ fontSize: 13, color: C.plumMute }}>
          {t("Đã lưu {n} ngữ cảnh", { n: kept })}
        </T>
      </View>

      {/* meter: 4 film frames, one lit per kept context */}
      <View accessibilityLabel={t("Đã lưu {n} ngữ cảnh", { n: kept })} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <View style={{ flexDirection: "row", gap: 4 }}>
          {Array.from({ length: GOAL }, (_, i) => (
            <View key={i} style={[s.frame, i < lit && { backgroundColor: lit >= GOAL ? C.ok : C.terra, borderColor: lit >= GOAL ? C.ok : C.terra }]} />
          ))}
        </View>
        <T style={{ flex: 1, fontSize: 13, lineHeight: 18, color: C.plum2 }} numberOfLines={1}>
          {kept >= GOAL ? t("Đủ 3–4 ngữ cảnh, sẽ nhớ lâu hơn!") : t("Gặp ở 3–4 ngữ cảnh sẽ nhớ lâu hơn.")}
        </T>
      </View>

      {mine.length > 0 && (
        <>
          <T f="sansSB" style={s.sub}>
            {t("Ngữ cảnh đã lưu").toUpperCase()}
          </T>
          <View style={s.card}>{mine.map(row)}</View>
        </>
      )}

      {ideas.length > 0 ? (
        <>
          <T f="sansSB" style={s.sub}>
            {t("Gợi ý").toUpperCase()}
          </T>
          <View style={[s.card, { borderStyle: "dashed" }]}>{ideas.map(row)}</View>
        </>
      ) : (
        mine.length === 0 && (
          <View style={[s.card, { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12 }]}>
            <Image source={IMG.mascotPeek} style={{ width: 44, height: 44 / RATIO.mascotPeek }} resizeMode="contain" />
            <T style={{ flex: 1, fontSize: 14, lineHeight: 20, color: C.plum2 }}>{t("Chưa gặp “{w}” ở câu nào khác. Xem thêm video để gặp lại nhé.", { w: item.text })}</T>
          </View>
        )
      )}
    </View>
  );
}

/** Peach wash over a row that just received the old main line; fades out. */
function Glow({ onEnd }) {
  const a = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.timing(a, { toValue: 0, duration: 900, delay: 250, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(onEnd);
  }, []);
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { left: -12, right: -12, backgroundColor: C.peach, opacity: a }]} />;
}

const s = StyleSheet.create({
  card: { borderRadius: 14, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, paddingHorizontal: 12, overflow: "hidden" },
  sub: { marginTop: 2, marginBottom: -2, fontSize: 12.5, letterSpacing: 0.6, color: C.plumMute },
  row: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 12 },
  rowMain: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10 },
  act: { width: 36, height: 36, borderRadius: 10, borderWidth: 1.5, borderColor: C.terra, alignItems: "center", justifyContent: "center" },
  divider: { borderTopWidth: 1, borderTopColor: C.line },
  thumb: { width: 72, height: 46, borderRadius: 6, overflow: "hidden", backgroundColor: C.plum, alignItems: "center", justifyContent: "center" },
  play: { width: 24, height: 24, borderRadius: 12, backgroundColor: "rgba(58,27,40,0.7)", alignItems: "center", justifyContent: "center", paddingLeft: 2 },
  frame: { width: 14, height: 18, borderRadius: 3, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.cream },
});
