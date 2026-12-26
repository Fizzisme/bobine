import { Children, useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, Image, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import Svg, { Circle, Path, SvgXml } from "react-native-svg";
import { ChevronLeft, Volume2 } from "lucide-react-native";
import { NAV_ICON, SearchIcon } from "./icons";
import { C, F, IMG, RATIO, shadowFloat } from "../theme";
import { speak } from "../lib/speech";
import { useStore } from "../lib/store";
import { useBack, useGo } from "../lib/nav";
import { t } from "../lib/i18n";
import { useNotifications } from "../lib/notifications";

/* ---------------- text ---------------- */
/** Text with the app defaults (Nunito 15, plum). `f` picks a font key from theme.F. */
export function T({ f = "sans", style, tight, ...p }) {
  // iOS clips the tone marks of Vietnamese capitals when line-height is tight (the web's ~1.1 works in browsers,
  // but not in native Text), so never go below a safe ratio (1.25 for Nunito, 1.3 for Literata), and give the first
  // line room on top for the tallest marks (topRoom below).
  // `tight`: English-only text (no tone marks), e.g. a big headword: allow ~1.1 so its lines don't drift apart.
  const flat = StyleSheet.flatten(style) || {};
  const min = flat.fontSize ? flat.fontSize * (tight ? 1.1 : f.startsWith("quote") ? 1.3 : 1.25) : 0;
  const safe = flat.lineHeight && flat.lineHeight < min ? { lineHeight: min } : null;
  return <Text {...p} style={[s.t, { fontFamily: F[f] }, style, safe, topRoom(f, flat, safe?.lineHeight ?? flat.lineHeight, tight)]} />;
}

/**
 * iOS cuts glyphs at the top edge of a Text box. In Nunito the highest Vietnamese marks (hỏi / ngã on a capital with a
 * circumflex: Ẩ, Ễ…) reach ~1.05 em above the baseline and the dot of i ~0.74 em, while a tight line box leaves less
 * than that above the first line (the font's descender takes 0.35 em at the bottom). So on iOS the box gets just the
 * missing room as paddingTop: the marks show in full and the spacing between lines does not change.
 */
const NUNITO_DESC = 0.353;
const NUNITO_ASC = 1.011;
function topRoom(f, flat, lh, tight) {
  if (Platform.OS !== "ios" || f.startsWith("quote")) return null;
  const size = flat.fontSize ?? 15;
  const need = (tight ? 0.78 : 1.06) * size; // English-only text has no stacked marks: room for i / l is enough
  // room above the baseline: with a set line height, the smaller of "descender at the bottom" and "glyphs centred"
  const have = lh ? Math.min(lh - NUNITO_DESC * size, ((NUNITO_ASC - NUNITO_DESC) / 2) * size + lh / 2) : NUNITO_ASC * size;
  const room = Math.ceil(need - have);
  if (room <= 0) return null;
  return { paddingTop: (flat.paddingTop ?? flat.paddingVertical ?? flat.padding ?? 0) + room };
}

/** Wrap bare strings in <T> so containers can take text or icons as children. */
const kids = (children, textStyle, f) =>
  Children.map(children, (c) =>
    typeof c === "string" || typeof c === "number" ? (
      <T f={f} style={textStyle}>
        {c}
      </T>
    ) : (
      c
    ),
  );

/* ---------------- press feedback (scale .95 / opacity .85, like the web) ---------------- */
// anything pressable reads as a button to screen readers unless it says otherwise (radio, tab, switch, link…).
// Phone only: on the web the "button" role turns the element into a real <button>, and a Press inside another
// Press (a bookmark inside a subtitle row…) would then nest buttons, which HTML forbids.
const PRESS_ROLE = Platform.OS === "web" ? undefined : "button";
export function Press({ style, noFeedback, disabled, accessibilityRole, accessibilityState, ...p }) {
  return (
    <Pressable
      {...p}
      accessibilityRole={accessibilityRole ?? (p.onPress ? PRESS_ROLE : undefined)}
      accessibilityState={disabled ? { ...accessibilityState, disabled: true } : accessibilityState}
      disabled={disabled}
      style={({ pressed }) => [typeof style === "function" ? style({ pressed }) : style, pressed && !noFeedback && !disabled && s.pressed]}
    />
  );
}

/* ---------------- sizing ---------------- */
/** CSS clamp(min, v, max). */
export const clamp = (min, v, max) => Math.min(max, Math.max(min, v));
/** { vw, vh } of the app frame (430px max width on web), for porting clamp(…vw…) / dvh values. */
export function useVW() {
  const { width, height } = useWindowDimensions();
  const w = Math.min(width, 430);
  return { vw: (n) => (n * w) / 100, vh: (n) => (n * height) / 100, width: w, height };
}

/** True while the system "reduce motion" setting is on: skip confetti, bounces and long transitions. */
export function useReducedMotion() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled?.()
      .then((v) => alive && setOn(!!v))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.("reduceMotionChanged", (v) => setOn(!!v));
    return () => {
      alive = false;
      sub?.remove?.();
    };
  }, []);
  return on;
}

/** `.pop`: fade + rise in (0.16s), replayed whenever `k` changes. */
export function Pop({ k, style, children, ...p }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    a.setValue(0);
    Animated.timing(a, { toValue: 1, duration: 160, useNativeDriver: true }).start();
  }, [k, a]);
  return (
    <Animated.View {...p} style={[style, { opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }, { scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) }] }]}>
      {children}
    </Animated.View>
  );
}

/* ---------------- brand ---------------- */
export const Logo = ({ h = 36 }) => <Image source={IMG.logo} style={{ height: h, width: h * RATIO.logo }} resizeMode="contain" accessibilityLabel="Bobine" />;

export function Header({ left, children, logoH = 36, tag = true }) {
  const go = useGo();
  return (
    <View style={s.header}>
      {left}
      <Press onPress={() => go("/home")} accessibilityLabel={t("Bobine – Trang chủ")}>
        <Logo h={logoH} />
      </Press>
      {tag && (
        <View style={s.tag}>
          <T f="dispSB" style={s.tagText}>
            {t("HỌC TIẾNG ANH\nQUA PHIM")}
          </T>
        </View>
      )}
      <View style={{ flex: 1 }} />
      {children}
    </View>
  );
}

export function IconBtn({ out, style, children, ...p }) {
  return (
    <Press {...p} style={[s.iconBtn, out && { borderWidth: 1.5, borderColor: C.plum }, style]}>
      {children}
    </Press>
  );
}

/**
 * The back button of every sub-page header (`Header left={<BackBtn />}`, Cài đặt, video): round 40 chevron, pulled
 * toward the edge so the logo / title keeps its place. Without `onPress` it goes back (or home).
 */
export function BackBtn({ onPress, disabled }) {
  const back = useBack();
  return (
    <IconBtn accessibilityLabel={t("Quay lại")} onPress={onPress ?? back} disabled={disabled} style={[{ marginLeft: -8, marginRight: -6 }, disabled && { opacity: 0.25 }]}>
      <ChevronLeft size={24} color={C.plum} />
    </IconBtn>
  );
}

/**
 * "?" in the header of every tab: opens Hướng dẫn at its top. Drawn like the bell next to it at rest: ink outline (2.3) on a cream body, no orange,
 * 32 in the same 40 box, squeezing while pressed. Next to the bell, put both in <HeaderIcons> so the gap matches.
 */
export function HelpBtn() {
  const go = useGo();
  const press = useRef(new Animated.Value(1)).current;
  const squeeze = (v) => Animated.timing(press, { toValue: v, duration: 100, useNativeDriver: true }).start();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t("Hướng dẫn sử dụng")}
      onPress={() => go("/guide")}
      onPressIn={() => squeeze(0.72)}
      onPressOut={() => squeeze(1)}
      style={s.iconBtn}
    >
      <Animated.View style={{ transform: [{ scale: press }] }}>
        <Svg width={32} height={32} viewBox="0 0 32 32">
          <Circle cx={16} cy={16} r={12.4} fill="#ffebd3" stroke="#390c21" strokeWidth={2.3} />
          <Path d="M12.5 12.8c0-2.3 1.6-3.9 3.7-3.9 2.2 0 3.8 1.4 3.8 3.4 0 2.7-3.7 3-3.7 6" fill="none" stroke="#390c21" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
          <Circle cx={16.3} cy={22.6} r={1.7} fill="#390c21" />
        </Svg>
      </Animated.View>
    </Pressable>
  );
}

/** "?" + bell (or the guest's "Đăng nhập" chip) side by side in a header, a small fixed gap apart. */
export const HeaderIcons = ({ children }) => <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>{children}</View>;

/**
 * Every close / clear "✕" in the app: a plum disc with the hand-drawn cross (cream with an orange shadow), the same
 * as the close button of the login sheet. `size` = the disc (22 in a search field, 28 on cards, 40 on sheets).
 * Not for the "wrong answer" ✗ marks of the quizzes: those are marks, not buttons.
 */
export function CloseBtn({ size = 40, style, accessibilityLabel, ...p }) {
  return (
    <Press accessibilityLabel={accessibilityLabel ?? t("Đóng")} {...p} style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: C.plum, alignItems: "center", justifyContent: "center" }, style]}>
      <SvgXml xml={NAV_ICON.close.on} width={Math.round(size * 0.62)} height={Math.round(size * 0.62)} />
    </Press>
  );
}

/**
 * Title row of a review session. The two ways out are separate: ‹ goes to the previous card (faded on the first one),
 * ✕ on the right leaves the session.
 */
export function SubBar({ title, count, onBack, onClose }) {
  return (
    <View style={s.subBar}>
      {/* the left slot is as wide as count + ✕ on the right, so the title stays centred */}
      <View style={{ width: 84 }}>
        <BackBtn onPress={onBack} disabled={!onBack} />
      </View>
      <T f="dispSB" style={{ flex: 1, textAlign: "center", fontSize: 24 }}>
        {title}
      </T>
      <View style={{ width: 84, flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 10 }}>
        <T f="sansSB">{count}</T>
        <CloseBtn size={32} accessibilityLabel={t("Thoát phiên ôn")} onPress={onClose} hitSlop={6} />
      </View>
    </View>
  );
}

/** Dialog in the middle of the screen (cream, radius 20) over a dark backdrop; a tap outside closes it. */
export function Dialog({ visible, title, onClose, children }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable accessibilityLabel={t("Đóng")} style={s.backdrop} onPress={onClose}>
        <Pressable accessibilityRole="alert" accessibilityLabel={title} style={s.dialog} onPress={() => {}}>
          <T f="dispSB" style={{ fontSize: 24, textAlign: "center" }}>
            {title}
          </T>
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/** Asks before something that is a nuisance to hit by mistake (Đăng xuất, leaving a session). */
export function ConfirmDialog({ visible, title, body, cancel, ok, onCancel, onOk }) {
  return (
    <Dialog visible={visible} title={title} onClose={onCancel}>
      <T style={{ marginTop: 6, textAlign: "center", fontSize: 15, lineHeight: 21, color: C.plum2 }}>{body}</T>
      <View style={{ flexDirection: "row", gap: 10, marginTop: 18 }}>
        <Btn v="out" style={{ flex: 1 }} onPress={onOk}>
          {ok}
        </Btn>
        <Btn style={{ flex: 1 }} onPress={onCancel}>
          {cancel}
        </Btn>
      </View>
    </Dialog>
  );
}

/**
 * Notification bell; the orange dot shows while there are unread notifications. Guests get a login shortcut instead.
 * Same feel as the bottom-nav icons: squeezes while pressed. On the Thông báo page (`active`) it is drawn "on"
 * (filled orange, heavier ink), pops in with a little overshoot, then rings with a short shake.
 */
export function NotifBell({ active }) {
  const { user } = useStore();
  const { unread } = useNotifications();
  const go = useGo();
  const pop = useRef(new Animated.Value(active ? 0.82 : 1)).current;
  const press = useRef(new Animated.Value(1)).current;
  const ring = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!active) return;
    const swing = (v, d) => Animated.timing(ring, { toValue: v, duration: d, useNativeDriver: true });
    Animated.sequence([
      Animated.timing(pop, { toValue: 1.04, duration: 176, useNativeDriver: true }),
      Animated.timing(pop, { toValue: 0.98, duration: 80, useNativeDriver: true }),
      Animated.timing(pop, { toValue: 1, duration: 64, useNativeDriver: true }),
      swing(-1, 70),
      swing(0.85, 110),
      swing(-0.6, 100),
      swing(0.35, 90),
      swing(-0.15, 80),
      swing(0, 70),
    ]).start();
  }, [active, pop, ring]);
  const rotate = ring.interpolate({ inputRange: [-1, 1], outputRange: ["-16deg", "16deg"] });
  const ink = active ? 2.8 : 2.3;
  const squeeze = (v) => Animated.timing(press, { toValue: v, duration: 100, useNativeDriver: true }).start();

  if (!user)
    return (
      <Press onPress={() => go("/login")} style={s.loginChip}>
        <T f="dispSB" style={{ fontSize: 16 }}>
          {t("Đăng nhập")}
        </T>
      </Press>
    );
  return (
    <Pressable
      onPress={active ? undefined : () => go("/notifications")}
      onPressIn={() => squeeze(0.72)}
      onPressOut={() => squeeze(1)}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      accessibilityLabel={unread ? t("Thông báo: {n} chưa đọc", { n: unread }) : t("Thông báo")}
      style={s.iconBtn}
    >
      <Animated.View style={{ transform: [{ scale: press }] }}>
        <Animated.View style={{ transformOrigin: "50% 12%", transform: [{ scale: Animated.multiply(pop, active ? 1.1 : 1) }, { rotate }] }}>
          <Svg width={32} height={32} viewBox="0 0 32 32">
            <Path d="M12.5 25a3.6 3.6 0 0 0 7 0" fill={active ? "#390c21" : "#ff900c"} stroke="#390c21" strokeWidth={ink - 0.1} />
            <Path d="M15.6 5V3.7" stroke="#390c21" strokeWidth={ink + 0.3} strokeLinecap="round" />
            <Path
              d="M16 5.5c-5.8 0-9.1 4.1-9.1 10.1 0 3.6-1.1 5-2.6 6.7-.9 1-.3 2.4 1.1 2.4h21.2c1.4 0 2-1.4 1.1-2.4-1.5-1.7-2.6-3.1-2.6-6.7C25.1 9.6 21.8 5.5 16 5.5Z"
              fill={active ? "#ff900c" : "#ffebd3"}
              stroke="#390c21"
              strokeWidth={ink}
              strokeLinejoin="round"
            />
            {active && <Path d="M10.4 15.4c0-3.4 1.7-5.8 4.6-6.4" fill="none" stroke="#ffebd3" strokeWidth={1.8} strokeLinecap="round" />}
            {unread > 0 && <Circle cx={25.2} cy={7.1} r={4.2} fill="#ff900c" stroke="#390c21" strokeWidth={1.8} />}
          </Svg>
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

/** Unread marker: a terra dot that sends out a ripple every couple of seconds (a drop on water). */
export function PulseDot({ size = 10, color = C.terra, style }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(a, { toValue: 1, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.delay(1300),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [a]);
  const dot = { position: "absolute", width: size, height: size, borderRadius: size / 2, backgroundColor: color };
  return (
    <View pointerEvents="none" style={[{ width: size, height: size }, style]}>
      <Animated.View style={[dot, { opacity: a.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }), transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [1, 3.2] }) }] }]} />
      <Animated.View style={[dot, { transform: [{ scale: a.interpolate({ inputRange: [0, 0.18, 0.4, 1], outputRange: [1, 0.8, 1.08, 1] }) }] }]} />
    </View>
  );
}

/* ---------------- film strip perforations ---------------- */
/**
 * A row (or column) of cream holes, clipped to its box. Replaces the CSS repeating-linear-gradient
 * (--perf-h: 9px hole / 8px gap, --perf-v: 10px hole / 9px gap).
 */
export function Holes({ vertical, hole = vertical ? 10 : 9, gap = vertical ? 9 : 8, color = C.cream, style, count = 48 }) {
  return (
    <View pointerEvents="none" style={[{ position: "absolute", overflow: "hidden", flexDirection: vertical ? "column" : "row" }, style]}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={vertical ? { height: hole, marginBottom: gap, width: "100%", backgroundColor: color } : { width: hole, marginRight: gap, height: "100%", backgroundColor: color, borderRadius: 1 }} />
      ))}
    </View>
  );
}

export const Perf = ({ terra }) => (
  <View style={{ height: 16, backgroundColor: terra ? C.terra : C.plum }}>
    <Holes style={{ top: 5, bottom: 5, left: 6, right: 6 }} />
  </View>
);

/** Film frames around a thumbnail: "h" = holes top & bottom (.film), "v" = left & right (.film-v), "l" = left only (.film-l). */
export function Film({ variant = "h", source, imgH, style, pad, children }) {
  const padding = pad ?? (variant === "h" ? { paddingVertical: 17, paddingHorizontal: 7 } : variant === "v" ? { paddingVertical: 6, paddingHorizontal: 20 } : { paddingTop: 6, paddingBottom: 6, paddingRight: 6, paddingLeft: 22 });
  return (
    <View style={[{ backgroundColor: C.plum, borderRadius: 6 }, padding, style]}>
      {variant === "h" && (
        <>
          <Holes style={{ left: 8, right: 8, top: 5, height: 6 }} />
          <Holes style={{ left: 8, right: 8, bottom: 5, height: 6 }} />
        </>
      )}
      {variant === "v" && (
        <>
          <Holes vertical style={{ top: 8, bottom: 8, left: 6, width: 8 }} />
          <Holes vertical style={{ top: 8, bottom: 8, right: 6, width: 8 }} />
        </>
      )}
      {variant === "l" && <Holes vertical style={{ top: 8, bottom: 8, left: 7, width: 8 }} />}
      <Image source={typeof source === "string" ? { uri: source } : source} style={{ width: "100%", height: imgH, borderRadius: 3 }} resizeMode="cover" />
      {children}
    </View>
  );
}

/** Duration badge on a thumbnail. `small` for thumbnails under ~110px wide. */
export const Dur = ({ children, small, style }) => (
  <View style={[s.dur, small && s.durSm, style]}>
    <T f="disp" style={{ color: C.cream, fontSize: small ? 11 : 13.5 }}>
      {children}
    </T>
  </View>
);

/* ---------------- ticket shapes ---------------- */
/** Ticket with a round notch cut in the middle of each side (.ticket). `notch` = colour behind the ticket. */
export function Ticket({ style, notch = C.cream, r = 12, children }) {
  return (
    <View style={[{ overflow: "hidden" }, style]}>
      {children}
      <View pointerEvents="none" style={[s.notch, { width: r * 2, height: r * 2, borderRadius: r, left: -r, marginTop: -r, backgroundColor: notch }]} />
      <View pointerEvents="none" style={[s.notch, { width: r * 2, height: r * 2, borderRadius: r, right: -r, marginTop: -r, backgroundColor: notch }]} />
    </View>
  );
}

/** Card with scalloped left/right edges (.scallop: a 7px notch every 22px). */
export function Scallop({ style, notch = C.peach2, children, ...p }) {
  const [h, setH] = useState(0);
  const n = Math.ceil(h / 22);
  return (
    <View {...p} style={[{ overflow: "hidden" }, style]} onLayout={(e) => setH(e.nativeEvent.layout.height)}>
      {children}
      {Array.from({ length: n }, (_, i) => [
        <View key={`l${i}`} pointerEvents="none" style={[s.scal, { top: i * 22 + 4, left: -7, backgroundColor: notch }]} />,
        <View key={`r${i}`} pointerEvents="none" style={[s.scal, { top: i * 22 + 4, right: -7, backgroundColor: notch }]} />,
      ])}
    </View>
  );
}

/* ---------------- layout ---------------- */
/** Scrollable page body with the 16px gutter used across the app. */
export function Body({ children, style, contentStyle, ...p }) {
  return (
    <ScrollView {...p} style={[{ flex: 1 }, style]} contentContainerStyle={[s.body, contentStyle]} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

export const TChip = ({ children, style, textStyle }) => (
  <View style={[s.chip, style]}>
    <T f="sansSB" style={[{ fontSize: 12.5 }, textStyle]} numberOfLines={1}>
      {children}
    </T>
  </View>
);

/* ---------------- buttons ---------------- */
const BTN = {
  pri: { bg: C.terra, fg: C.cream },
  plum: { bg: C.plum, fg: C.cream },
  apri: { bg: C.apricot, fg: C.plum },
  out: { bg: C.paper, fg: C.plum, border: true },
};

export function Btn({ v = "pri", block, style, textStyle, disabled, children, ...p }) {
  const c = BTN[v];
  return (
    <Press
      {...p}
      disabled={disabled}
      style={[s.btn, { backgroundColor: c.bg }, c.border && { borderWidth: 1.5, borderColor: C.plum }, block && { alignSelf: "stretch" }, disabled && { opacity: 0.5 }, style]}
    >
      {kids(children, [{ color: c.fg, fontSize: 20 }, textStyle], "dispSB")}
    </Press>
  );
}

/* Ribbon artwork: [image, width %, height %] = the CSS background-size of .ribbon-video / -analysis / -replay */
const RIBBON = {
  video: [IMG.ticketTerra, 105, 263, C.cream],
  analysis: [IMG.ticketApricot, 104, 169, C.plum],
  replay: [IMG.ticketReplay, 105, 215, C.cream],
};

export function Ribbon({ variant = "video", onPress, disabled, style, textStyle, children }) {
  const [src, w, h, fg] = RIBBON[variant];
  // Android sizes a stretched Image with % width/left wrongly (the ticket came out narrow and off-centre),
  // so measure the box and place the artwork in pixels; % is only the first-frame fallback.
  const [box, setBox] = useState(null);
  const art = box
    ? { width: (box.width * w) / 100, height: (box.height * h) / 100, left: (box.width * (100 - w)) / 200, top: (box.height * (100 - h)) / 200 }
    : { width: `${w}%`, height: `${h}%`, left: `${(100 - w) / 2}%`, top: `${(100 - h) / 2}%` };
  const onLayout = (e) => {
    const { width, height } = e.nativeEvent.layout;
    if (!box || box.width !== width || box.height !== height) setBox({ width, height });
  };
  const body = (
    <>
      <Image source={src} resizeMode="stretch" style={[{ position: "absolute" }, art]} />
      {/* On web the absolute artwork paints over static siblings; a View is position: relative, so icons wrapped in
          one stay above the ticket (text already is). */}
      {kids(Children.map(children, (c) => (typeof c === "string" || typeof c === "number" || !c ? c : <View>{c}</View>)), [{ color: fg, fontSize: 22, textTransform: "uppercase" }, textStyle], "dispSB")}
    </>
  );
  const boxStyle = [s.ribbon, disabled && { opacity: 0.5 }, style];
  if (!onPress)
    return (
      <View style={boxStyle} onLayout={onLayout}>
        {body}
      </View>
    );
  return (
    <Press onPress={onPress} disabled={disabled} style={boxStyle} onLayout={onLayout}>
      {body}
    </Press>
  );
}

/** Colour for icons placed inside a Ribbon. */
export const ribbonFg = (variant) => RIBBON[variant][3];

export function Switch({ on, onChange, label }) {
  return (
    <Pressable accessibilityRole="switch" accessibilityState={{ checked: on }} accessibilityLabel={label} onPress={() => onChange(!on)} style={[s.switch, { backgroundColor: on ? C.terra : C.plumMute }]}>
      <View style={[s.knob, { right: on ? 3 : 27 }]} />
    </Pressable>
  );
}

export function Radio({ on }) {
  return (
    <View style={[s.radio, { borderColor: on ? C.terra : C.plumMute }]}>
      {on && <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: C.terra }} />}
    </View>
  );
}

export function Speak({ text, size = 44, style }) {
  return (
    <Press accessibilityLabel={t("Nghe phát âm: {text}", { text })} onPress={() => speak(text)} style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: C.terra, alignItems: "center", justifyContent: "center" }, style]}>
      <Volume2 size={size > 48 ? 24 : 20} color={C.cream} />
    </Press>
  );
}

export const Brush = ({ w = 150, style }) => (
  <Svg viewBox="0 0 200 16" preserveAspectRatio="none" width={w} height={12} style={style}>
    <Path d="M3 11C40 5 92 3 140 4.5c22 .7 40 2 56 4" stroke={C.terra} strokeWidth={5} fill="none" strokeLinecap="round" />
    <Path d="M30 14c40-3 80-4 120-2" stroke={C.terra} strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.7} />
  </Svg>
);

// the magnifier is faded like an unselected tab, and lights up while the field is focused or holds a query
export function SearchField({ value, onChange, placeholder, icon, style }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[s.search, style]}>
      {icon ?? <SearchIcon size={20} on={focused || !!value} />}
      <TextInput
        value={value}
        onChangeText={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        placeholderTextColor={C.plumMute}
        accessibilityLabel={placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        style={s.input}
      />
      {/* clear the query in one tap */}
      {!!value && (
        <CloseBtn size={22} accessibilityLabel={t("Xoá tìm kiếm")} onPress={() => onChange("")} hitSlop={11} />
      )}
    </View>
  );
}

/**
 * One choice in a row of filters (Video: topic, Sổ từ: word class): pill, plum border on paper; the chosen one is
 * terra with cream text. `count` (optional) sits after the label. Put the row in a container with
 * accessibilityRole="radiogroup".
 */
export function FilterChip({ label, count, on, onPress }) {
  return (
    <Press accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={onPress} style={[s.filter, on && { borderColor: C.terra, backgroundColor: C.terra }]}>
      <T f="sansSB" style={{ fontSize: 13.5, color: on ? C.cream : C.plum }}>
        {label}
      </T>
      {count !== undefined && (
        <T f="sansSB" style={{ fontSize: 12, color: on ? C.peach : C.plumMute }}>
          {count}
        </T>
      )}
    </Press>
  );
}

/** Horizontal rule in the line colour. */
export const Hr = ({ style }) => <View style={[{ height: StyleSheet.hairlineWidth * 2, backgroundColor: C.line }, style]} />;

const s = StyleSheet.create({
  t: { color: C.plum, fontSize: 15 },
  pressed: { transform: [{ scale: 0.95 }], opacity: 0.85 },
  header: { marginHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 10, paddingBottom: 8, paddingTop: 4 },
  tag: { borderLeftWidth: 1.5, borderLeftColor: C.plum, paddingLeft: 10 },
  tagText: { fontSize: 12.5, lineHeight: 14.5 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  backdrop: { flex: 1, backgroundColor: "rgba(30,15,21,0.45)", alignItems: "center", justifyContent: "center", padding: 24 },
  dialog: { width: "100%", maxWidth: 360, borderRadius: 20, backgroundColor: C.cream, padding: 20, ...shadowFloat },
  subBar: { flexDirection: "row", alignItems: "center", paddingVertical: 6, paddingHorizontal: 16 },
  loginChip: { minHeight: 36, borderRadius: 10, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, paddingHorizontal: 12, justifyContent: "center" },
  dur: { position: "absolute", right: 10, bottom: 10, height: 22, paddingHorizontal: 7, borderRadius: 5, backgroundColor: "rgba(30,15,21,0.82)", alignItems: "center", justifyContent: "center" },
  durSm: { right: 12, bottom: 12, height: 17, paddingHorizontal: 5, borderRadius: 4 },
  notch: { position: "absolute", top: "50%" },
  scal: { position: "absolute", width: 14, height: 14, borderRadius: 7 },
  body: { flexGrow: 1, gap: 12, paddingHorizontal: 16, paddingBottom: 16, paddingTop: 10 },
  chip: { minHeight: 24, borderRadius: 7, backgroundColor: C.peach, paddingHorizontal: 9, justifyContent: "center", alignSelf: "flex-start" },
  btn: { minHeight: 50, borderRadius: 12, paddingHorizontal: 18, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  ribbon: { height: 54, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingHorizontal: 30, overflow: "hidden", alignSelf: "stretch" },
  switch: { width: 54, height: 30, borderRadius: 15 },
  knob: { position: "absolute", top: 3, width: 24, height: 24, borderRadius: 12, backgroundColor: C.paper },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, backgroundColor: C.paper, alignItems: "center", justifyContent: "center" },
  filter: { minHeight: 36, flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 18, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, paddingHorizontal: 14 },
  search: { height: 46, flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 10, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, paddingHorizontal: 14 },
  input: { flex: 1, minWidth: 0, fontSize: 15, color: C.plum, fontFamily: F.sans, paddingVertical: 0, outlineStyle: "none" },
});
