import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, PanResponder, Platform, ScrollView, StyleSheet, View } from "react-native";
import { Lightbulb, Play, Volume2, X } from "lucide-react-native";
import { SvgXml } from "react-native-svg";
import { C, ROLE, ROLE_INK, TAG, shadowSheet } from "../theme";
import { NAV_ICON } from "./icons";
import { CloseBtn, Holes, Pop, Press, T } from "./ui";
import { IntonationGuide } from "./Intonation";
import { PARTS, WORD_CLASSES, analyze, partsOf } from "../lib/analysis";
import { speak } from "../lib/speech";
import { t } from "../lib/i18n";

const TABS = [
  { id: "chunks", label: "Từng cụm" },
  { id: "grammar", label: "Ngữ pháp" },
  { id: "phrases", label: "Từ vựng" },
  { id: "sound", label: "Phát âm" },
];
const SPEEDS = [1, 0.75, 0.5];
const tint = (part) => `${ROLE[part]}1A`; // the part's color at ~10% for fills
const joined = (n) => (Array.isArray(n) ? n[0] : (n.en ?? n.k.map(joined).join(" ")));

/**
 * Sentence analysis (MH-06): a sheet up to half-way over the (paused) video. The sentence colored by parts with a
 * legend like the subtitle one, then four
 * film-strip tabs — chunks (translations, reading by chunks, a diagram), grammar, phrases, pronunciation.
 * Drag down anywhere while the content is scrolled to the top to close.
 * Data: lib/analysis.js (hand-written demo for the restaurant video, lighter auto analysis elsewhere).
 */
export default function AnalysisSheet({ line, areaH, onClose, mkSaved, sentenceItem, isSaved, toggleSaved, expanded, onExpand, onResize, onResizeEnd, bottomInset = 0 }) {
  const a = useMemo(() => analyze(line), [line]);
  const [tab, setTab] = useState("chunks");

  const y = useRef(new Animated.Value(areaH || 600)).current;
  useEffect(() => {
    Animated.timing(y, { toValue: 0, duration: 220, useNativeDriver: true }).start();
  }, [y]);
  const close = useRef(onClose);
  close.current = onClose;
  // latest props for the pan below (built once)
  const size = useRef({});
  size.current = { expanded, onResize, onResizeEnd };
  // Pull down anywhere while the content is at its top → the sheet follows the finger and closes.
  // Phones: Android's native scroll view grabs vertical drags for itself (and got stuck when switched off and on), so
  // there the content is scrolled by this one pan instead: drag up/down scrolls it (with a fling), and once it is at
  // the top a further pull down moves the sheet — in the same gesture. Web: a normal ScrollView (wheel), and the pan
  // only takes a pull down while that ScrollView is at its top.
  const NATIVE = Platform.OS !== "web";
  const sheetH = useRef(areaH || 600);
  const body = useRef(null); // web ScrollView
  const scrollY = useRef(new Animated.Value(0)).current; // phones: content offset
  const m = useRef({ y: 0, viewH: 0, contentH: 0, start: 0, onHead: false, resize: false }).current;
  const maxY = () => Math.max(0, m.contentH - m.viewH);
  useEffect(() => {
    const id = scrollY.addListener(({ value }) => {
      m.y = value;
      if (value < 0 || value > maxY()) {
        scrollY.stopAnimation();
        scrollY.setValue(Math.min(Math.max(0, value), maxY()));
      }
    });
    return () => scrollY.removeListener(id);
  }, [scrollY]);
  const toTop = () => {
    scrollY.stopAnimation();
    scrollY.setValue(0);
    m.y = 0;
    body.current?.scrollTo({ y: 0, animated: false });
  };
  const pick = (id) => {
    setTab(id);
    toTop(); // each tab starts at its top
  };
  // let go: spring back up, or slide the rest of the way down and close (keeps the fling's speed)
  const back = () => Animated.spring(y, { toValue: 0, damping: 22, stiffness: 260, mass: 0.9, useNativeDriver: true }).start();
  const away = (vy = 0) => {
    const left = Math.max(0, sheetH.current - (y.__getValue?.() ?? 0));
    const ms = Math.max(140, Math.min(280, vy > 0 ? left / vy : 260));
    Animated.timing(y, { toValue: sheetH.current, duration: ms, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(() => close.current());
  };
  const pan = useMemo(() => {
    const vertical = (g) => Math.abs(g.dy) > 6 && Math.abs(g.dy) > Math.abs(g.dx) * 1.4;
    const want = (g) => vertical(g) && (NATIVE || m.onHead || (m.y <= 2 && g.dy > 0));
    return PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) => want(g),
      onMoveShouldSetPanResponder: (_, g) => want(g),
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (_, g) => {
        // a drag that starts on the handle / title bar resizes the sheet: up = bigger, down (when big) = back to normal
        m.resize = m.onHead && (size.current.expanded || g.dy < 0);
        scrollY.stopAnimation();
        m.start = m.y;
      },
      onPanResponderMove: (_, g) => {
        if (m.resize) return size.current.onResize(g.dy);
        // content first; whatever pull is left past its top moves the sheet
        const want = m.start - g.dy;
        if (want >= 0) {
          y.setValue(0);
          if (NATIVE) scrollY.setValue(Math.min(want, maxY()));
        } else {
          if (NATIVE) scrollY.setValue(0);
          y.setValue(-want);
        }
      },
      onPanResponderRelease: (_, g) => {
        if (m.resize) {
          size.current.onResizeEnd(g.dy, g.vy);
          return;
        }
        const pulled = g.dy - m.start; // how far the sheet itself moved
        if (pulled > 0) {
          // a quick flick down closes from anywhere; a slow drag closes only past half the sheet, else it springs back
          const flick = g.vy > 0.6 && pulled > 24;
          const far = pulled > sheetH.current * 0.5 && g.vy > -0.2;
          if (flick || far) away(g.vy);
          else back();
        } else if (NATIVE && Math.abs(g.vy) > 0.05) {
          Animated.decay(scrollY, { velocity: -g.vy, deceleration: 0.997, useNativeDriver: false }).start();
        }
      },
      onPanResponderTerminate: () => (m.resize ? size.current.onResizeEnd(0, 0) : back()),
    });
  }, [y, scrollY]);

  const item = line.grammar ? mkSaved("phrase", line.grammar.save.text, line.grammar.save.vi) : sentenceItem;
  const done = isSaved(item.id);
  const legend = useMemo(() => {
    const used = new Set([...a.ch.map((c) => c.part), ...partsOf(a.tree)]);
    return Object.keys(PARTS).filter((p) => used.has(p)); // always in the fixed order
  }, [a]);

  return (
    <Animated.View {...pan.panHandlers} onLayout={(e) => (sheetH.current = e.nativeEvent.layout.height)} accessibilityLabel={t("Phân tích câu")} style={[s.sheet, bottomInset > 0 && { paddingBottom: 0 }, { transform: [{ translateY: y }] }]} onTouchEnd={() => (m.onHead = false)} onTouchCancel={() => (m.onHead = false)}>
      <View onTouchStart={() => (m.onHead = true)} style={s.head}>
      {/* tapping the handle does the same as dragging it */}
      <Press accessibilityLabel={expanded ? t("Thu nhỏ bảng phân tích") : t("Mở rộng bảng phân tích")} onPress={() => onExpand(!expanded)} hitSlop={{ top: 8, bottom: 8, left: 40, right: 40 }} style={{ alignSelf: "center" }}>
        <View style={s.handle} />
      </Press>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <T f="dispSB" style={{ flex: 1, fontSize: 18, letterSpacing: 0.5 }}>
          {t("PHÂN TÍCH CÂU")}
        </T>
        {/* save lives up here as an icon (grey = not saved, colour = saved) so the sheet keeps its height for the analysis */}
        <Press
          accessibilityLabel={done ? t("Bỏ lưu câu này") : line.grammar ? t("Lưu cấu trúc") : t("Lưu câu này")}
          accessibilityState={{ selected: done }}
          onPress={() => toggleSaved(item)}
          hitSlop={4}
          style={{ width: 32, height: 32, alignItems: "center", justifyContent: "center" }}
        >
          <SvgXml xml={done ? NAV_ICON.save.on : NAV_ICON.save.off} width={24} height={24} />
        </Press>
        {/* a visible way out besides the drag (screen readers, mouse) — slides down like the drag does */}
        <CloseBtn size={32} onPress={() => away()} hitSlop={6} />
      </View>
      </View>

      {/* the sentence, each chunk underlined in its part's color, with the translation */}
      <View style={s.card}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 5, rowGap: 4 }}>
          {a.ch.map(({ en, part }, i) => (
            <View key={i} style={{ borderBottomWidth: 2, borderBottomColor: ROLE[part], paddingBottom: 1 }}>
              <T f="sansSB" style={{ fontSize: 16, lineHeight: 21 }}>
                {en}
              </T>
            </View>
          ))}
        </View>
        <T style={{ marginTop: 6, fontSize: 13.5, lineHeight: 19, color: C.plum2 }}>{line.vi}</T>
      </View>
      {/* what the colors mean — same look as the underline legend under the video title */}
      <View accessibilityLabel={t("Chú thích màu")} style={s.legend}>
        {legend.map((p) => (
          <View key={p} style={s.legendItem}>
            <View style={[s.legendBar, { backgroundColor: ROLE[p] }]} />
            <T style={{ fontSize: 12, color: C.plumMute }}>{t(PARTS[p].label)}</T>
          </View>
        ))}
      </View>

      {/* film-strip tabs, like Đã xem / Sổ từ */}
      <View accessibilityRole="tablist" style={s.strip}>
        <Holes style={{ left: 6, right: 6, top: 3, height: 5 }} hole={6} gap={6} />
        <Holes style={{ left: 6, right: 6, bottom: 3, height: 5 }} hole={6} gap={6} />
        <View style={{ flexDirection: "row", gap: 2 }}>
          {TABS.map((tb) => {
            const on = tab === tb.id;
            return (
              <Press key={tb.id} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => pick(tb.id)} style={[s.tab, { backgroundColor: on ? C.terra : C.cream }]}>
                <T f="dispSB" numberOfLines={1} style={{ fontSize: 14.5, color: on ? C.cream : C.plum }}>
                  {t(tb.label)}
                </T>
              </Press>
            );
          })}
        </View>
      </View>

      {NATIVE ? (
        // phones: scrolled by the sheet's pan (see above)
        <View
          style={{ flex: 1, overflow: "hidden" }}
          onLayout={(e) => {
            m.viewH = e.nativeEvent.layout.height;
            if (m.y > maxY()) scrollY.setValue(maxY()); // the sheet grew: less is left to scroll
          }}
        >
          <Animated.View
            onLayout={(e) => {
              // the content got shorter (the video moved on to another line, a shorter tab): keep the offset in range
              m.contentH = e.nativeEvent.layout.height;
              if (m.y > maxY()) scrollY.setValue(maxY());
            }}
            style={{ paddingBottom: 8 + bottomInset, transform: [{ translateY: Animated.multiply(scrollY, -1) }] }}
          >
            <Pop k={tab} style={{ gap: 14 }}>
              {tab === "chunks" && <Chunks a={a} line={line} />}
              {tab === "grammar" && <Grammar a={a} />}
              {tab === "phrases" && <Phrases a={a} />}
              {tab === "sound" && <Sound a={a} line={line} />}
            </Pop>
          </Animated.View>
        </View>
      ) : (
        <ScrollView ref={body} style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 8 + bottomInset }} scrollEventThrottle={16} onScroll={(e) => (m.y = e.nativeEvent.contentOffset.y)}>
          <Pop k={tab} style={{ gap: 14 }}>
            {tab === "chunks" && <Chunks a={a} line={line} />}
            {tab === "grammar" && <Grammar a={a} />}
            {tab === "phrases" && <Phrases a={a} />}
            {tab === "sound" && <Sound a={a} line={line} />}
          </Pop>
        </ScrollView>
      )}
    </Animated.View>
  );
}

// uppercased in JS: iOS textTransform with letterSpacing can leave Vietnamese letters lowercase
const Label = ({ children, style }) => (
  <T f="sansSB" style={[s.label, style]}>
    {typeof children === "string" ? children.toUpperCase() : children}
  </T>
);
const Empty = ({ children }) => <T style={{ fontSize: 13.5, lineHeight: 19, color: C.plumMute }}>{children}</T>;

/** An English line that is read aloud on tap, with its Vietnamese under it. */
function Say({ en, vi, rate }) {
  return (
    <Press accessibilityLabel={t("Nghe: {text}", { text: en })} onPress={() => speak(en, rate)} style={s.example}>
      <Volume2 size={14} color={C.terra} style={{ marginTop: 3 }} />
      <View style={{ flex: 1 }}>
        <T f="sansSB" style={{ fontSize: 14, lineHeight: 19 }}>
          {en}
        </T>
        {!!vi && <T style={{ fontSize: 13, lineHeight: 18, color: C.plumMute }}>{vi}</T>}
      </View>
    </Press>
  );
}

/* ---------------- tab 1: translations, reading by chunks, sentence diagram ---------------- */
function Chunks({ a, line }) {
  return (
    <>
      {(!!a.lit || !!line.vi) && (
        <View style={s.table}>
          {!!a.lit && (
            <View style={s.tr}>
              <T f="sansSB" style={s.th}>
                {t("Dịch sát nghĩa")}
              </T>
              <T style={s.td}>{a.lit}</T>
            </View>
          )}
          {!!line.vi && (
            <View style={[s.tr, !!a.lit && { borderTopWidth: 1, borderTopColor: C.line }]}>
              <T f="sansSB" style={s.th}>
                {t("Dịch tự nhiên")}
              </T>
              <T f="sansSB" style={s.td}>
                {line.vi}
              </T>
            </View>
          )}
        </View>
      )}

      <View>
        <Label>{t("Đọc theo cụm")}</Label>
        <T style={{ fontSize: 12.5, lineHeight: 17, color: C.plumMute, marginBottom: 6 }}>{t("Đọc và hiểu theo từng cụm thay vì dịch từng chữ.")}</T>
        <View style={{ gap: 6 }}>
          {a.ch.map((c, i) => (
            <Chunk key={i} c={c} />
          ))}
        </View>
      </View>

      <View>
        <Label>{t("Sơ đồ câu")}</Label>
        <Diagram type={a.type} tree={a.tree} />
      </View>
    </>
  );
}

/** One reading chunk: English + Vietnamese on the left; on the right the part it plays (colored) and what kind of
 *  phrase it is — both from fixed lists. */
function Chunk({ c }) {
  return (
    <View style={[s.chunk, { backgroundColor: tint(c.part) }]}>
      <View style={[s.bar, { backgroundColor: ROLE[c.part] }]} />
      <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
        <T f="sansB" style={{ fontSize: 15, lineHeight: 20 }}>
          {c.en}
        </T>
        {!!c.vi && <T style={{ fontSize: 13.5, lineHeight: 18 }}>{c.vi}</T>}
      </View>
      {/* fixed width + stretched texts: Android under-measures some Vietnamese words and would wrap them */}
      <View style={{ width: 126, gap: 1 }}>
        <T f="sansB" numberOfLines={1} style={{ alignSelf: "stretch", fontSize: 12, lineHeight: 16, color: ROLE_INK[c.part], textAlign: "right" }}>
          {t(PARTS[c.part].label)}
        </T>
        {!!c.kind && c.kind !== PARTS[c.part].label && (
          <T numberOfLines={1} style={{ alignSelf: "stretch", fontSize: 11.5, lineHeight: 15, color: C.plumMute, textAlign: "right" }}>
            {t(c.kind)}
          </T>
        )}
      </View>
    </View>
  );
}

/** Tree diagram: the kind of sentence on top, groups (clauses, phrases) below it, words / chunks as leaves. Scrolls sideways when wide. */
function Diagram({ type, tree }) {
  const [w, setW] = useState(0); // room inside the box
  const [size, setSize] = useState(null); // the tree at full size
  // shrink a wide tree to fit (down to 85%); past that it scrolls sideways
  const k = size && w ? Math.min(1, Math.max(0.85, w / size.w)) : 1;
  const wide = size && w && size.w * k > w + 1;
  return (
    <View style={s.diagram} onLayout={(e) => setW(e.nativeEvent.layout.width - 20)}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ minWidth: w, justifyContent: "center" }}>
        {/* scaled around its center; negative margins take back the space it no longer covers */}
        <View
          onLayout={(e) => {
            const { width, height } = e.nativeEvent.layout;
            setSize((o) => (o && o.w === width && o.h === height ? o : { w: width, h: height }));
          }}
          style={[
            { alignSelf: "flex-start", marginVertical: 10 },
            size && k < 1 && { marginHorizontal: (size.w * (k - 1)) / 2, marginVertical: 10 + (size.h * (k - 1)) / 2, transform: [{ scale: k }] },
          ]}
        >
          <Branch node={{ root: true, l: t(type), k: tree }} />
        </View>
      </ScrollView>
      {wide && <T style={{ fontSize: 11.5, color: C.plumMute, textAlign: "center", marginBottom: 6 }}>{t("← vuốt ngang để xem hết →")}</T>}
    </View>
  );
}

const STEM = 10;
function Branch({ node }) {
  if (Array.isArray(node)) {
    const p = node[1];
    const lb = t(PARTS[p].label);
    // Android under-measures some Vietnamese labels (stacked tone marks) and wraps them: give the box room up front
    // and let the texts fill its width (alignSelf stretch) instead of their own measured width
    const need = (txt, px) => txt.length * px + 18;
    const minWidth = Math.min(130, Math.max(50, need(node[0], 7.8), need(lb, 6.6)));
    return (
      <View style={[s.leaf, { minWidth, borderColor: ROLE[p], backgroundColor: tint(p) }]}>
        <T f="sansB" textBreakStrategy="simple" numberOfLines={need(node[0], 7.8) <= 130 ? 1 : 3} style={{ fontSize: 13.5, lineHeight: 18, textAlign: "center", alignSelf: "stretch" }}>
          {node[0]}
        </T>
        <T f="sansSB" textBreakStrategy="simple" numberOfLines={need(lb, 6.6) <= 130 ? 1 : 2} style={{ fontSize: 11, lineHeight: 15, textAlign: "center", alignSelf: "stretch", color: ROLE_INK[p] }}>
          {lb}
        </T>
      </View>
    );
  }
  const last = node.k.length - 1;
  return (
    <View style={{ alignItems: "center" }}>
      {node.root ? (
        <View style={s.root}>
          <T f="dispSB" style={{ fontSize: 13, letterSpacing: 0.4, color: C.cream }}>
            {t("CÂU")}
          </T>
          <T f="sansSB" style={{ fontSize: 12, lineHeight: 16, color: C.cream, textAlign: "center", alignSelf: "stretch" }}>
            {node.l}
          </T>
        </View>
      ) : (
        <View style={[s.group, { borderColor: ROLE[node.p], backgroundColor: node.p === "cl" ? C.cream2 : tint(node.p) }]}>
          <T f="sansB" textBreakStrategy="simple" numberOfLines={1} style={{ fontSize: 12, lineHeight: 16, color: ROLE_INK[node.p], textAlign: "center", alignSelf: "stretch" }}>
            {t(PARTS[node.p].label)}
          </T>
          <T textBreakStrategy="simple" style={{ fontSize: 12.5, lineHeight: 17, textAlign: "center", alignSelf: "stretch" }}>
            {joined(node)}
          </T>
        </View>
      )}
      <View style={s.stem} />
      <View style={{ flexDirection: "row", alignItems: "flex-start", flexShrink: 0 }}>
        {node.k.map((k, i) => (
          <View key={i} style={{ alignItems: "center", flexShrink: 0, paddingHorizontal: 3 }}>
            {last > 0 && <View style={[s.rail, { left: i === 0 ? "50%" : 0, right: i === last ? "50%" : 0 }]} />}
            <View style={s.stem} />
            <Branch node={k} />
          </View>
        ))}
      </View>
    </View>
  );
}

/* ---------------- tab 2: grammar — each pattern used in the sentence as a small general lesson ---------------- */
function Formula({ f, size = 14 }) {
  return (
    <T f="sansSB" style={{ fontSize: size, lineHeight: size + 6, textAlign: "center" }}>
      {f.map(([txt, p], i) => (
        <T key={i} f="sansSB" style={{ fontSize: size, color: p ? ROLE_INK[p] : C.plum }}>
          {txt}
        </T>
      ))}
    </T>
  );
}

function Grammar({ a }) {
  if (!a.g.length) return <Empty>{t("Câu này là câu giao tiếp cố định, không có điểm ngữ pháp cần chú ý. Xem thẻ Cụm từ.")}</Empty>;
  return a.g.map((g, n) => (
    <View key={g.id} style={s.lesson}>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
        {a.g.length > 1 && (
          <View style={s.num}>
            <T f="dispB" style={{ fontSize: 13, color: C.cream }}>
              {n + 1}
            </T>
          </View>
        )}
        <View style={{ flex: 1 }}>
          {/* blue underline = Ngữ pháp, as on the subtitles */}
          <View style={{ alignSelf: "flex-start", borderBottomWidth: 2, borderBottomColor: TAG.gram, paddingBottom: 1 }}>
            <T f="sansB" style={{ fontSize: 15.5, lineHeight: 21 }}>
              {g.t}
            </T>
          </View>
          {!!g.n && <T style={{ marginTop: 6, fontSize: 12.5, lineHeight: 17, color: C.plumMute }}>{g.n}</T>}
        </View>
      </View>
      {!!g.m && (
        <T style={{ fontSize: 13.5, lineHeight: 19 }}>
          <T f="sansB" style={{ fontSize: 13.5 }}>
            {t("Ý nghĩa:")}
          </T>{" "}
          {g.m}
        </T>
      )}
      {!!g.ex && <T style={{ fontSize: 13.5, lineHeight: 19, color: C.plum2 }}>{g.ex}</T>}
      {!!g.f && (
        <View style={s.formula}>
          <Formula f={g.f} />
        </View>
      )}
      {g.apply?.length > 0 && (
        <View>
          <Label>{t("Áp dụng trong câu")}</Label>
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 5 }}>
            {g.apply.map(([en, note, p], i) => (
              <View key={i} style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                {i > 0 && (
                  <T f="sansB" style={{ fontSize: 13, color: C.plumMute }}>
                    +
                  </T>
                )}
                <View style={[s.piece, { backgroundColor: tint(p) }]}>
                  <T f="sansB" style={{ fontSize: 13.5, lineHeight: 18, color: ROLE_INK[p] }}>
                    {en}
                  </T>
                  {!!note && <T style={{ fontSize: 11.5, lineHeight: 15, color: C.plumMute }}>{note}</T>}
                </View>
              </View>
            ))}
          </View>
        </View>
      )}
      {g.eg?.length > 0 && (
        <View style={{ gap: 6 }}>
          <Label>{t("Ví dụ khác")}</Label>
          {g.eg.map(([en, vi]) => (
            <Say key={en} en={en} vi={vi} />
          ))}
        </View>
      )}
      {g.err && (
        <View style={{ gap: 4 }}>
          <Label>{t("Lỗi hay gặp")}</Label>
          <View style={[s.mistake, { backgroundColor: C.bad100 }]}>
            <X size={14} color={C.bad} />
            <T style={{ flex: 1, fontSize: 13.5, color: C.bad, textDecorationLine: "line-through" }}>{g.err[0]}</T>
          </View>
          <View style={[s.mistake, { backgroundColor: C.ok100 }]}>
            <T f="sansB" style={{ fontSize: 13, color: C.ok }}>
              ✓
            </T>
            <T f="sansSB" style={{ flex: 1, fontSize: 13.5, color: C.ok }}>
              {g.err[1]}
            </T>
          </View>
          <T style={{ fontSize: 13, lineHeight: 18, color: C.plum2 }}>{g.err[2]}</T>
        </View>
      )}
    </View>
  ));
}

/* ---------------- tab 3: vocabulary — single words (word class) and phrases (phrasal verbs, collocations, set expressions) ---------------- */
function Phrases({ a }) {
  if (!a.ph.length) return <Empty>{t("Câu này không có từ vựng cần chú ý.")}</Empty>;
  return a.ph.map(([en, vi, kind, note, eg]) => {
    const tag = WORD_CLASSES.includes(kind) ? TAG.vocab : TAG.phrase; // one word vs several, like the subtitles
    return (
      <View key={en} style={s.lesson}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Press accessibilityLabel={t("Nghe: {text}", { text: en })} onPress={() => speak(en.replace(/…|\/.*$/g, ""))} style={s.say}>
            <Volume2 size={14} color={tag} />
          </Press>
          {/* underline as on the subtitles: Từ vựng (one word) or Cụm từ (several) */}
          <View style={{ flex: 1, alignItems: "flex-start" }}>
            <View style={{ borderBottomWidth: 2, borderBottomColor: tag }}>
              <T f="sansB" textBreakStrategy="simple" style={{ fontSize: 15.5, lineHeight: 21 }}>
                {en}
              </T>
            </View>
          </View>
          {!!kind && (
            <View style={s.kind}>
              <T f="sansSB" style={{ fontSize: 11, color: C.plum2 }}>
                {t(kind)}
              </T>
            </View>
          )}
        </View>
        <T f="sansSB" style={{ fontSize: 14, lineHeight: 19, color: C.terra }}>
          {vi}
        </T>
        {!!note && <T style={{ fontSize: 13, lineHeight: 18, color: C.plum2 }}>{note}</T>}
        {eg && <Say en={eg[0]} vi={eg[1]} />}
      </View>
    );
  });
}

/* ---------------- tab 4: pronunciation — listen at a chosen speed, intonation, linking, reductions ---------------- */
function Sound({ a, line }) {
  const [speed, setSpeed] = useState(1);
  const rate = 0.9 * speed;
  const p = a.p;
  return (
    <>
      <View style={[s.box, { flexDirection: "row", alignItems: "center", gap: 10 }]}>
        <Press accessibilityLabel={t("Nghe câu")} onPress={() => speak(line.en, rate)} style={s.play}>
          <Play size={18} color={C.cream} fill={C.cream} />
        </Press>
        <View style={{ flex: 1, gap: 5 }}>
          <T f="sansSB" style={{ fontSize: 13.5 }}>
            {t("Nghe câu")}
          </T>
          <View accessibilityRole="radiogroup" style={{ flexDirection: "row", gap: 5 }}>
            {SPEEDS.map((v) => {
              const on = v === speed;
              return (
                <Press key={v} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => setSpeed(v)} style={[s.speed, on && { backgroundColor: C.plum, borderColor: C.plum }]}>
                  <T f="sansSB" style={{ fontSize: 12.5, color: on ? C.cream : C.plum }}>
                    {`x${v}`}
                  </T>
                </Press>
              );
            })}
          </View>
        </View>
      </View>

      <View>
        <Label>{t("Ngữ điệu")}</Label>
        <IntonationGuide sentence={line.en} />
      </View>

      {p.link?.length > 0 && (
        <View style={{ gap: 6 }}>
          <Label>{t("Nối âm")}</Label>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            {p.link.map((l) => (
              <Press key={l} accessibilityLabel={t("Nghe: {text}", { text: l.replace(/‿/g, " ") })} onPress={() => speak(l.replace(/‿/g, " "), rate)} style={s.link}>
                <T f="sansSB" style={{ fontSize: 14, color: C.plum }}>
                  {l}
                </T>
              </Press>
            ))}
          </View>
        </View>
      )}
      {p.red?.length > 0 && (
        <View style={{ gap: 6 }}>
          <Label>{t("Đọc thế nào")}</Label>
          {p.red.map(([written, spoken, note]) => (
            <View key={written}>
              <T f="sansSB" style={{ fontSize: 14, lineHeight: 19 }}>
                {written} <T style={{ fontSize: 14, color: C.terra }}>{spoken}</T>
              </T>
              {!!note && <T style={{ fontSize: 13, lineHeight: 18, color: C.plumMute }}>{note}</T>}
            </View>
          ))}
        </View>
      )}
      {!!p.tip && (
        <View style={[s.box, { flexDirection: "row", gap: 8 }]}>
          <Lightbulb size={16} color={C.terra} style={{ marginTop: 2 }} />
          <T style={{ flex: 1, fontSize: 13.5, lineHeight: 19 }}>{p.tip}</T>
        </View>
      )}
    </>
  );
}

const s = StyleSheet.create({
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    gap: 10,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: C.cream,
    paddingHorizontal: 16,
    paddingBottom: 12,
    paddingTop: 8,
    ...shadowSheet,
  },
  head: { gap: 10 },
  handle: { alignSelf: "center", height: 5, width: 44, borderRadius: 3, backgroundColor: C.plumMute, marginVertical: 2 },
  card: { borderRadius: 12, backgroundColor: C.peach2, padding: 12 },
  strip: { borderRadius: 4, backgroundColor: C.plum, paddingHorizontal: 3, paddingVertical: 11 },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 5 },
  label: { fontSize: 11.5, letterSpacing: 0.4, color: C.plumMute, marginBottom: 4 },
  table: { borderRadius: 12, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.paper, paddingHorizontal: 12 },
  tr: { flexDirection: "row", gap: 10, paddingVertical: 9 },
  th: { width: 92, fontSize: 12.5, lineHeight: 18, color: C.plumMute },
  td: { flex: 1, fontSize: 13.5, lineHeight: 19 },
  chunk: { flexDirection: "row", gap: 10, borderRadius: 10, paddingVertical: 7, paddingRight: 10, overflow: "hidden" },
  bar: { width: 4 },
  diagram: { borderRadius: 12, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.paper },
  root: { alignItems: "center", borderRadius: 10, backgroundColor: C.plum, paddingHorizontal: 12, paddingVertical: 5 },
  group: { alignItems: "center", maxWidth: 190, borderRadius: 10, borderWidth: 1.5, paddingHorizontal: 9, paddingVertical: 5 },
  leaf: { alignItems: "center", flexShrink: 0, maxWidth: 130, borderRadius: 9, borderWidth: 1.5, paddingHorizontal: 7, paddingVertical: 5 },
  stem: { width: 1.5, height: STEM, backgroundColor: C.plumMute, opacity: 0.55 },
  rail: { position: "absolute", top: 0, height: 1.5, backgroundColor: C.plumMute, opacity: 0.55 },
  legend: { flexDirection: "row", flexWrap: "wrap", columnGap: 14, rowGap: 4, marginTop: -2 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendBar: { width: 16, height: 3, borderRadius: 2 },
  lesson: { gap: 9, borderRadius: 14, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.paper, padding: 12 },
  num: { width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center", backgroundColor: TAG.gram, marginTop: 1 },
  formula: { borderRadius: 10, backgroundColor: C.cream2, paddingHorizontal: 10, paddingVertical: 9 },
  piece: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  example: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  mistake: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  say: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: C.peach2 },
  kind: { borderRadius: 7, backgroundColor: C.cream2, paddingHorizontal: 7, paddingVertical: 2 },
  box: { borderRadius: 12, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.paper, padding: 12 },
  play: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: C.terra },
  speed: { minWidth: 46, alignItems: "center", borderRadius: 8, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.cream, paddingHorizontal: 8, paddingVertical: 3 },
  link: { borderRadius: 8, backgroundColor: C.peach2, paddingHorizontal: 10, paddingVertical: 4 },
});
