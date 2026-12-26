import { Children, createContext, useContext, useEffect, useRef, useState } from "react";
import { Animated, Easing, Image, Keyboard, Platform, Pressable, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Check, CircleAlert } from "lucide-react-native";
import TermsModal from "../components/TermsModal";
import { SvgXml } from "react-native-svg";
import { C, F, IMG, RATIO, shadowSheet } from "../theme";
import { Btn, Perf, T, clamp } from "../components/ui";
import { EyeIcon, FacebookIcon, GoogleIcon, LockIcon, MailIcon, NAV_ICON, UserIcon } from "../components/icons";
import { useStore } from "../lib/store";
import { useGo } from "../lib/nav";
import { t } from "../lib/i18n";

/**
 * Stage for Chào mừng / Đăng nhập / Đăng ký (ported from bobine-web app/(auth)/layout.tsx + AuthViews.tsx).
 * The three screens are rendered at once and switched with transform / opacity animations:
 *  - the mascot is laid out at its big welcome size and scaled down into a bubble on the auth screens;
 *  - the title fades in, then the form sheet slides up from the bottom;
 *  - login / register share one sheet: the tab highlight slides and the forms cross-fade.
 */
const TITLES = {
  login: { title: "Chào mừng trở lại!", sub: "Đăng nhập để tiếp tục học" },
  register: { title: "Tạo tài khoản", sub: "Chỉ mất một phút để bắt đầu" },
};
/** How long the loading screen stays up after a successful login / register. */
const SPLASH_MS = 3000;
const BOUNCE = Easing.bezier(0.34, 1.2, 0.64, 1);

const AuthCtx = createContext({ go: () => {}, compact: false, vh: 800, setSplash: () => {}, notify: () => {}, kb: 0, scrollRef: { current: null } });

const KB_EASE = Easing.bezier(0.22, 0.9, 0.3, 1);

/**
 * Keyboard state plus one 0→1 value (`anim`) that runs in step with the keyboard (same duration on iOS).
 * `open` stays true until the hide animation has finished, so the layout does not snap back early.
 * `onShow` runs right before `open` flips (used to freeze the hero's resting height).
 */
function useKeyboard(onShow) {
  const [h, setH] = useState(0);
  const [open, setOpen] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;
  const cb = useRef(onShow);
  cb.current = onShow;
  useEffect(() => {
    const ios = Platform.OS === "ios";
    const run = (to, e, done) => Animated.timing(anim, { toValue: to, duration: e?.duration || 250, easing: KB_EASE, useNativeDriver: false }).start(done);
    const show = Keyboard.addListener(ios ? "keyboardWillShow" : "keyboardDidShow", (e) => {
      cb.current?.();
      setH(e.endCoordinates?.height ?? 0);
      setOpen(true);
      run(1, e);
    });
    const hide = Keyboard.addListener(ios ? "keyboardWillHide" : "keyboardDidHide", (e) =>
      run(0, e, ({ finished }) => {
        if (finished) setOpen(false);
      })
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, [anim]);
  return { h, open, anim };
}

/**
 * In-app dialog in the Bobine style (replaces the native alert): a cinema-ticket card with the mascot on top and
 * the buttons under the perforation. `notify(msg, kind, extra)` in the context shows it after the field shake.
 *   extra = { title, hint, ok, more: { label, onPress } }  (all optional)
 * The ticket art keeps its ratio; if the text is long the card grows and the art stretches a little vertically.
 */
const TICKET_SPLIT = 0.55; // where the dashed line sits inside alert-ticket.png (fraction of its height)
function NoticeDialog({ notice, onClose }) {
  const { width } = useWindowDimensions();
  const o = useRef(new Animated.Value(0)).current;
  const [th, setTh] = useState(0);
  const [bh, setBh] = useState(0);
  useEffect(() => {
    Animated.timing(o, { toValue: 1, duration: 280, easing: BOUNCE, useNativeDriver: true }).start();
  }, [o]);
  const close = (after) =>
    Animated.timing(o, { toValue: 0, duration: 140, useNativeDriver: true }).start(() => {
      onClose();
      after?.();
    });

  const bad = notice.kind !== "info";
  const cw = Math.min(width - 32, 380);
  const H = Math.max(cw / RATIO.alertTicket, (th + 36) / TICKET_SPLIT, (bh + 28) / (1 - TICKET_SPLIT));
  const title = t(notice.title ?? (bad ? "Chưa được rồi" : "Đã xong"));
  const body = notice.hint ? `${t(notice.msg)} ${t(notice.hint)}` : t(notice.msg);
  const mascotH = Math.min(86, H * TICKET_SPLIT - 22);

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { zIndex: 40, alignItems: "center", justifyContent: "center", opacity: o.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: "clamp" }) }]}>
      <Pressable accessibilityLabel={t("Đóng thông báo")} onPress={() => close()} style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(58,27,40,0.6)" }]} />
      <Animated.View accessibilityRole="alert" style={{ width: cw, height: H, transform: [{ scale: o.interpolate({ inputRange: [0, 1], outputRange: [0.88, 1] }) }, { translateY: o.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }}>
        <Image source={IMG.alertTicket} resizeMode="stretch" style={{ position: "absolute", width: cw, height: H }} />

        {/* above the perforation: mascot + title + message */}
        <View style={{ position: "absolute", top: 0, left: 0, right: 0, height: H * TICKET_SPLIT, justifyContent: "center", paddingHorizontal: 26 }}>
          <View onLayout={(e) => setTh(e.nativeEvent.layout.height)} style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
            <Image source={bad ? IMG.alertMascot : IMG.loading[0]} resizeMode="contain" style={{ width: mascotH * (bad ? RATIO.alertMascot : 1), height: mascotH }} />
            <View style={{ flex: 1 }}>
              <T f="dispB" style={{ fontSize: 21, color: C.plum, textTransform: "uppercase" }}>
                {title}
              </T>
              <T style={{ marginTop: 4, fontSize: 14, color: C.plum2 }}>{body}</T>
            </View>
          </View>
        </View>

        {/* below it: buttons */}
        <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: H * (1 - TICKET_SPLIT), justifyContent: "center", paddingHorizontal: 24 }}>
          <View onLayout={(e) => setBh(e.nativeEvent.layout.height)} style={{ alignItems: "center", gap: 10 }}>
            <ChunkyBtn style={{ alignSelf: "stretch" }} onPress={() => close()} bg={C.terra} edge={C.terra2} fg={C.cream} h={42} fontSize={19} depth={3}>
              {t(notice.ok ?? "Đã hiểu")}
            </ChunkyBtn>
            {notice.more && (
              <Pressable onPress={() => close(notice.more.onPress)} hitSlop={8}>
                <T f="sansSB" style={{ fontSize: 14, color: C.plum, textDecorationLine: "underline" }}>
                  {t(notice.more.label)}
                </T>
              </Pressable>
            )}
          </View>
        </View>
      </Animated.View>
    </Animated.View>
  );
}
const validEmail = (v) => /^\S+@\S+\.\S+$/.test(v.trim());

/** Animate `value` to `to` whenever `to` changes. */
function useTo(to, cfg) {
  const v = useRef(new Animated.Value(to)).current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    Animated.timing(v, { toValue: to, useNativeDriver: true, ...(typeof cfg === "function" ? cfg(to) : cfg) }).start();
  }, [to]); // eslint-disable-line react-hooks/exhaustive-deps
  return v;
}

export default function AuthScreen({ route, navigation }) {
  useStore(); // re-render the whole stage when the app language changes (children use the global t())
  const insets = useSafeAreaInsets();
  const { width, height: vh } = useWindowDimensions();
  const W = Math.min(width, 430);
  const [target, setTarget] = useState(route.params?.mode ?? "welcome");
  useEffect(() => {
    if (route.params?.mode) setTarget(route.params.mode);
  }, [route.params?.mode]);
  const welcome = target === "welcome";
  const compact = vh < 900;
  const [splash, setSplash] = useState(false);
  const [notice, setNotice] = useState(null);
  const [regH, setRegH] = useState(0); // height of the sign-up fields; the login form spreads out to match
  const noticeTimer = useRef(undefined);
  useEffect(() => () => clearTimeout(noticeTimer.current), []);
  const notify = (msg, kind = "error", extra) => {
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice({ msg, kind, ...extra }), 500);
  };
  // while typing, the mascot / title are collapsed so the sheet gets all the room above the keyboard
  const prevTarget = useRef(target);
  const quick = prevTarget.current !== "welcome" && target !== "welcome";
  useEffect(() => {
    prevTarget.current = target;
  }, [target]);
  const heroNow = useRef(0); // hero's resting (flex) height, tracked while it is not collapsed
  const [startH, setStartH] = useState(0);
  const { h: kb, open, anim } = useKeyboard(() => setStartH(heroNow.current));
  const typing = open && !welcome;
  const scrollRef = useRef(null);

  // keep the last auth title while fading back to the welcome screen
  const [shown, setShown] = useState(TITLES[target] ?? TITLES.login);
  if (TITLES[target] && TITLES[target] !== shown) setShown(TITLES[target]);

  const go = (mode) => {
    // a field of the form we are leaving may still hold focus: drop the keyboard so it does not "stay up on its own"
    Keyboard.dismiss();
    if (mode === target) return;
    setTarget(mode);
    navigation.setParams({ mode });
  };

  // mascot sizes (px): big on welcome, bubble on auth; tops mirror the web's CSS clamp() values
  const big = clamp(120, vh * 0.26, 300);
  const small = clamp(64, vh * 0.14, 240);
  const shrink = small / big;
  const tw = Math.max(vh * 0.06, vh * 0.37 - 160);
  const ta = Math.max(12, vh * 0.03, vh * 0.14 - 115);
  // login and sign-up share one sheet height (sign-up's, it has the most rows): it may climb until just under the
  // subtitle, so the hero keeps the mascot + that line, no more
  const tall = !welcome;
  const heroMin = ta + small + (tall ? 44 : 112); // tall: the sheet may climb to just under the subtitle
  // room left for the sheet under the hero, measured: the screen minus the perforated strip on top. Android draws
  // behind the navigation bar, so anything taller would push the buttons under it.
  const [rootH, setRootH] = useState(0);
  const [perfH, setPerfH] = useState(0);
  const room = (rootH || vh - insets.top) - perfH - heroMin;

  // closing (back to welcome) must feel simultaneous: the sheet drops while the mascot grows, so no slow-start bounce and no long delays
  const p = useTo(welcome ? 0 : 1, (to) => (to ? { duration: 700, easing: BOUNCE } : { duration: 520, easing: Easing.bezier(0.2, 0.8, 0.2, 1) }));
  const ground = useTo(welcome ? 0 : 1, (to) => ({ duration: to ? 700 : 450 }));
  const dots = useTo(welcome ? 0 : 1, (to) => ({ duration: 500, delay: to ? 500 : 0 }));
  const brand = useTo(welcome ? 1 : 0, (to) => (to ? { duration: 450, delay: 220 } : { duration: 200 }));
  const title = useTo(welcome ? 0 : 1, (to) => ({ duration: 700, delay: to ? 300 : 0 }));

  const dot = (d, color, left, top) => <Animated.View pointerEvents="none" style={{ position: "absolute", width: d, height: d, borderRadius: d / 2, backgroundColor: color, left, top, opacity: dots }} />;

  return (
    <AuthCtx.Provider value={{ go, compact, vh, setSplash, kb: typing ? kb : 0, scrollRef, quick, notify, regH, setRegH }}>
      {/* iOS does not resize the window for the keyboard, so pad the bottom ourselves; Android resizes by itself */}
      <Animated.View onLayout={(e) => setRootH(e.nativeEvent.layout.height)} style={{ flex: 1, backgroundColor: C.cream, overflow: "hidden", paddingBottom: Platform.OS === "ios" ? anim.interpolate({ inputRange: [0, 1], outputRange: [0, kb] }) : 0 }}>
        {/* plum ground (fades in). Tapping the dark area closes the sheet, like a mobile bottom sheet. */}
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: C.plum, opacity: ground }]}>
          <Pressable accessibilityLabel={t("Đóng")} disabled={welcome} onPress={() => go("welcome")} style={{ flex: 1 }} />
        </Animated.View>

        <Animated.View pointerEvents="none" onLayout={(e) => setPerfH(e.nativeEvent.layout.height)} style={{ opacity: ground }}>
          <Perf />
        </Animated.View>

        {/* hero: takes whatever height is left; its children are absolutely positioned */}
        <Animated.View
          pointerEvents="none"
          onLayout={(e) => {
            if (!typing) heroNow.current = e.nativeEvent.layout.height;
          }}
          style={typing ? { height: anim.interpolate({ inputRange: [0, 1], outputRange: [startH, 0] }), overflow: "hidden" } : { flex: 1, minHeight: heroMin }}
        >
          {dot(12, C.apricot, W / 2 - small / 2 - 28, ta + 12)}
          {dot(10, C.cream, W / 2 + small / 2 + 22, ta + 40)}
          {dot(8, C.peach, W / 2 + small / 2 + 2, ta - 4)}

          {/* mascot: laid out big, scaled down (from its top-centre) into the bubble */}
          <Animated.View
            style={{
              position: "absolute",
              top: tw,
              left: W / 2 - big / 2,
              width: big,
              height: big,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: big / 2,
              overflow: welcome ? "visible" : "hidden",
              transformOrigin: "50% 0%",
              transform: [{ translateY: p.interpolate({ inputRange: [0, 1], outputRange: [0, ta - tw] }) }, { scale: p.interpolate({ inputRange: [0, 1], outputRange: [1, shrink] }) }],
            }}
          >
            <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: big / 2, backgroundColor: C.peach, opacity: p.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: "clamp" }) }]} />
            <Animated.Image
              source={IMG.mascotCheer}
              resizeMode="contain"
              style={{ height: big, width: big * RATIO.mascotCheer, transform: [{ scale: p.interpolate({ inputRange: [0, 1], outputRange: [1, 0.7] }) }] }}
            />
          </Animated.View>

          {/* logo + tagline right under the mascot's feet */}
          <Animated.View style={{ position: "absolute", left: 16, right: 16, top: tw + big + 2, alignItems: "center", gap: 8, opacity: brand, transform: [{ translateY: brand.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }}>
            <Image source={IMG.logo} accessibilityLabel={t("Bobine – Học tiếng Anh qua phim")} resizeMode="contain" style={{ width: Math.min(clamp(230, W * 0.32, 330), W * 0.62), height: Math.min(clamp(230, W * 0.32, 330), W * 0.62) / RATIO.logo }} />
            {/* the line break is written in the string, so no word is ever left alone on the second line */}
            <T f="sansB" style={{ fontSize: 19, lineHeight: 27, color: C.plum, textAlign: "center" }}>{t("Học tiếng Anh thư thái\nnhư một buổi xem phim")}</T>
          </Animated.View>

          {/* subtitle: fades in after the mascot has shrunk */}
          <Animated.View style={{ position: "absolute", left: 16, right: 16, top: ta + small + 20, opacity: title, transform: [{ translateY: title.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }}>
            <T style={{ textAlign: "center", fontSize: 15, color: C.peach }}>{t(shown.sub)}</T>
          </Animated.View>
        </Animated.View>

        {/* bottom area: welcome buttons and the form sheet share it */}
        <View style={typing ? { flex: 1, justifyContent: "flex-end" } : null}>
          <WelcomeBlock active={welcome} bottom={insets.bottom} />
          <AuthSheet active={!welcome} bottom={insets.bottom} tall={tall} maxH={room}>
            <View style={{ marginTop: compact ? 40 : 44 }}>
              <AuthTabs active={target} />
            </View>
            <Stack style={{ marginTop: compact ? 8 : clamp(12, vh * 0.02, 20) }}>
              {[
                ["login", <LoginForm key="l" active={target === "login"} />],
                ["register", <RegisterForm key="r" active={target === "register"} />],
              ].map(([mode, form]) => (
                <Fade key={mode} on={target === mode}>
                  {form}
                </Fade>
              ))}
            </Stack>
          </AuthSheet>
        </View>

        {/* full-frame loading screen after a successful login / register */}
        {splash && (
          <View style={StyleSheet.absoluteFill}>
            <Splash />
          </View>
        )}

        {notice && <NoticeDialog notice={notice} onClose={() => setNotice(null)} />}
      </Animated.View>
    </AuthCtx.Provider>
  );
}

/* ---------------- stage pieces ---------------- */

/** Children stacked in one cell (like a CSS grid cell): the box is as tall as the tallest child. */
function Stack({ style, children }) {
  const [hs, setHs] = useState({});
  const h = Math.max(0, ...Object.values(hs));
  return (
    <View style={[{ height: h || undefined }, style]}>
      {Children.map(children, (c, i) => (
        // box-none: an inactive layer stacked on top must not swallow touches meant for the one below
        <View pointerEvents="box-none" style={h || i ? { position: "absolute", left: 0, right: 0, top: 0 } : null} onLayout={(e) => setHs((o) => (o[i] === e.nativeEvent.layout.height ? o : { ...o, [i]: e.nativeEvent.layout.height }))}>
          {c}
        </View>
      ))}
    </View>
  );
}

/** Cross-fade layer: invisible layers ignore touches. */
function Fade({ on, children }) {
  const o = useTo(on ? 1 : 0, { duration: 180 });
  return (
    <Animated.View accessibilityElementsHidden={!on} importantForAccessibility={on ? "auto" : "no-hide-descendants"} pointerEvents={on ? "auto" : "none"} style={{ opacity: o }}>
      {children}
    </Animated.View>
  );
}

/** Fields appear one after another once their sheet is up (.stagger). */
function Stagger({ active, style, children }) {
  const items = Children.toArray(children);
  const vals = useRef(items.map(() => new Animated.Value(active ? 1 : 0))).current;
  const first = useRef(true);
  const { quick } = useContext(AuthCtx); // switching Đăng nhập <-> Đăng ký: the sheet is already up, no need to wait for it
  useEffect(() => {
    if (first.current && active) {
      // first mount on an auth screen: play the entrance
      vals.forEach((v) => v.setValue(0));
    }
    first.current = false;
    const delay = quick ? 40 : 600;
    Animated.parallel(vals.map((v, i) => Animated.timing(v, { toValue: active ? 1 : 0, duration: active ? (quick ? 260 : 450) : 150, delay: active ? delay + (quick ? 35 : 70) * Math.min(i, 5) : 0, useNativeDriver: true }))).start();
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <View style={style}>
      {items.map((c, i) => (
        <Animated.View key={i} style={{ opacity: vals[i] ?? 1 }}>
          {c}
        </Animated.View>
      ))}
    </View>
  );
}

/** A cream bottom sheet; the X (close.svg on a plum disc) sits above the form. */
function AuthSheet({ active, bottom, tall, maxH, children }) {
  const { go, compact, vh, kb, scrollRef } = useContext(AuthCtx);
  const [h, setH] = useState(vh);
  const y = useRef(new Animated.Value(active ? 0 : vh)).current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current && active) {
      // opened straight on login / register: slide up after the mascot
      y.setValue(vh);
    }
    first.current = false;
    Animated.timing(y, active ? { toValue: 0, duration: 600, delay: 300, easing: Easing.bezier(0.22, 1, 0.36, 1), useNativeDriver: true } : { toValue: h * 1.05, duration: 280, easing: Easing.bezier(0.4, 0, 1, 1), useNativeDriver: true }).start();
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps

  const minH = compact ? Math.min(vh - 250, 520) : vh * 0.46;
  const pb = (compact ? clamp(16, vh * 0.12 - 70, 36) : 24) + bottom;
  const x = compact ? 32 : 36;
  // tall: as high as its content needs on this device, between the usual height and what the hero leaves
  const [contentH, setContentH] = useState(0);
  const pt = compact ? 10 : 20;
  const tallPb = bottom + 10; // just clear of the home indicator
  const fit = Math.max(minH, Math.min(maxH, contentH + pt + tallPb));
  return (
    <Animated.View
      onLayout={(e) => setH(e.nativeEvent.layout.height)}
      pointerEvents={active ? "auto" : "none"}
      style={[
        s.sheet,
        // keyboard up: fill everything above it (the content scrolls) instead of keeping the tall resting size
        kb > 0 ? { flex: 1, paddingTop: 10, paddingBottom: 12 } : tall && contentH > 0 ? { height: fit, paddingTop: pt, paddingBottom: tallPb } : { minHeight: Math.min(minH, maxH), maxHeight: Math.min(Math.max(minH, vh - 250), maxH), paddingTop: compact ? 10 : 20, paddingBottom: pb },
        { transform: [{ translateY: y }] },
      ]}
    >
      <ScrollView ref={scrollRef} onContentSizeChange={(_, h) => setContentH(h)} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20 }}>
        <View style={{ flex: 1, width: "100%", maxWidth: 460, alignSelf: "center" }}>{children}</View>
      </ScrollView>
      {/* outside the ScrollView so it is never clipped; sits where the web puts it (top-right of the content column) */}
      <Pressable accessibilityLabel={t("Đóng")} onPress={() => go("welcome")} style={({ pressed }) => [s.close, { top: compact ? 8 : 18, right: 20, width: x, height: x, borderRadius: x / 2 }, pressed && { transform: [{ scale: 0.9 }] }]}>
        <SvgXml xml={NAV_ICON.close.on} width={24} height={24} />
      </Pressable>
    </Animated.View>
  );
}

/** Button with the chunky bottom edge (box-shadow 0 4px 0) that sinks when pressed. */
function ChunkyBtn({ onPress, disabled, bg, edge, fg, border, h, fontSize, f = "dispSB", depth = 4, style, children }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={style}>
      {({ pressed }) => {
        const down = pressed && !disabled;
        return (
          <View style={{ borderRadius: 12, backgroundColor: edge, paddingBottom: down ? 1 : depth, marginTop: down ? depth - 1 : 0 }}>
            <View style={[{ height: h, borderRadius: 12, backgroundColor: bg, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8 }, border && { borderWidth: 1.5, borderColor: C.plum }]}>
              {typeof children === "string" ? (
                // uppercased here, not with textTransform: iOS left "ả" lowercase in "TẠO TÀI KHOẢN" (letterSpacing set)
                <T f={f} style={{ fontSize, color: fg, letterSpacing: 0.4 }}>
                  {children.toUpperCase()}
                </T>
              ) : (
                children
              )}
            </View>
          </View>
        );
      }}
    </Pressable>
  );
}

/** Primary CTA of the forms (terra, grey when disabled). */
function Cta({ disabled, onPress, children }) {
  const { compact } = useContext(AuthCtx);
  return (
    <ChunkyBtn onPress={onPress} disabled={disabled} bg={disabled ? C.line : C.terra} edge={disabled ? "#cfb597" : C.terra2} fg={disabled ? C.plumMute : C.cream} h={compact ? 44 : 54} fontSize={compact ? 20 : 24}>
      {children}
    </ChunkyBtn>
  );
}

/** Bottom block of the welcome screen. */
function WelcomeBlock({ active, bottom }) {
  const { go } = useContext(AuthCtx);
  const nav = useGo();
  const { continueAsGuest } = useStore();
  // guest path: same entry rule as an account (survey first, then Trang chủ)
  const tryAsGuest = () => {
    continueAsGuest();
    nav("/start", { reset: true });
  };
  const a = useTo(active ? 1 : 0, (to) => (to ? { duration: 450, delay: 180 } : { duration: 300 }));
  return (
    <Animated.View
      pointerEvents={active ? "auto" : "none"} style={{ position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingBottom: 56 + bottom, paddingTop: 8, opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }}
    >
      <View style={{ width: "100%", maxWidth: 460, alignSelf: "center", gap: 12 }}>
        <ChunkyBtn onPress={() => go("register")} bg={C.terra} edge={C.terra2} fg={C.cream} h={54} fontSize={24}>
          {t("Tạo tài khoản")}
        </ChunkyBtn>
        <ChunkyBtn onPress={() => go("login")} bg={C.paper} edge={C.line} fg={C.terra} border h={54} fontSize={24} depth={3}>
          {t("đăng nhập")}
        </ChunkyBtn>
        <Pressable accessibilityRole="button" onPress={tryAsGuest} hitSlop={4} style={{ minHeight: 44, alignItems: "center", justifyContent: "center" }}>
          <T f="sansSB" style={{ fontSize: 14, color: C.terra, textDecorationLine: "underline" }}>
            {t("Xem thử không cần tài khoản")}
          </T>
        </Pressable>
      </View>
    </Animated.View>
  );
}

/** Login / register switcher: the highlight slides from one tab to the other while the sheet stays put. */
function AuthTabs({ active }) {
  const { go, compact } = useContext(AuthCtx);
  const [w, setW] = useState(0);
  const right = useTo(active === "register" ? 1 : 0, { duration: 300, easing: Easing.out(Easing.quad) });
  const tabs = [
    { mode: "login", label: "Đăng nhập" },
    { mode: "register", label: "Đăng ký" },
  ];
  return (
    <View accessibilityRole="tablist" onLayout={(e) => setW(e.nativeEvent.layout.width)} style={[s.tabs, { height: compact ? 40 : 48 }]}>
      {/* inner width = outer - 2 x 1.5 border - 2 x 3 padding; each half of it is one tab */}
      <Animated.View style={[s.tabHl, { width: (w - 9) / 2, transform: [{ translateX: right.interpolate({ inputRange: [0, 1], outputRange: [0, (w - 9) / 2] }) }] }]} />
      {tabs.map((tab) => {
        const on = tab.mode === active;
        return (
          <Pressable key={tab.mode} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => !on && go(tab.mode)} style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <T f={on ? "sansB" : "sansM"} style={{ fontSize: 16, color: on ? C.plum : C.plum2 }}>
              {t(tab.label)}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Red line right under the input (or checkbox) it is about. */
const FieldError = ({ children }) => (
  <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={{ marginTop: 4, flexDirection: "row", alignItems: "flex-start", gap: 5 }}>
    <CircleAlert size={15} color={C.bad} style={{ marginTop: 1.5 }} />
    <T f="sansSB" style={{ flex: 1, fontSize: 13, lineHeight: 18, color: C.bad }}>
      {children}
    </T>
  </View>
);

/**
 * Labelled input box. `error` (a message, or true for the red border alone) marks the field itself: red label, border
 * and the message right under the box. `shakeKey` replays the .shake animation; `required` adds a red * to the label.
 */
function Field({ label, icon, error, required, shakeKey, right, ...input }) {
  const { compact, scrollRef } = useContext(AuthCtx);
  const wrap = useRef(null);
  const x = useRef(new Animated.Value(0)).current;
  // scroll the focused field into view once the keyboard + layout animation have settled
  const reveal = () =>
    setTimeout(() => {
      const sv = scrollRef.current;
      const inner = sv?.getInnerViewRef?.();
      if (!wrap.current || !inner) return;
      wrap.current.measureLayout(inner, (_x, y) => sv.scrollTo({ y: Math.max(0, y - 70), animated: true }), () => {});
    }, 380);
  useEffect(() => {
    if (!shakeKey) return;
    const seq = [-8, 7, -6, 5, -3, 2, 0].map((v) => Animated.timing(x, { toValue: v, duration: 64, useNativeDriver: true }));
    Animated.sequence(seq).start();
  }, [shakeKey, x]);
  return (
    <View ref={wrap} collapsable={false}>
      <T f="sansSB" style={compact ? { marginBottom: 2, fontSize: 13, lineHeight: 18 } : { marginBottom: 4, fontSize: 14 }}>
        {t(label)}
        {required && <T f="sansB" style={{ fontSize: compact ? 13 : 14, color: C.bad }}> *</T>}
      </T>
      <Animated.View style={[s.box, { height: compact ? 38 : 54, borderColor: error ? C.bad : C.plum }, !!error && { borderWidth: 2, backgroundColor: C.bad100 }, { transform: [{ translateX: x }] }]}>
        {icon}
        <TextInput accessibilityLabel={required ? `${t(label)}, ${t("bắt buộc")}` : t(label)} placeholderTextColor={C.plumMute} selectionColor={C.terra} autoCorrect={false} spellCheck={false} {...input} onFocus={reveal} style={s.input} />
        {right}
      </Animated.View>
      {typeof error === "string" && <FieldError>{error}</FieldError>}
    </View>
  );
}

/** Tick box of the forms ("Ghi nhớ đăng nhập", the terms). */
const Tick = ({ on, bad }) => <View style={[s.tick, bad && { borderColor: C.bad, borderWidth: 2 }, on && { backgroundColor: C.terra, borderColor: C.terra }]}>{on && <Check size={14} color={C.cream} strokeWidth={3} />}</View>;

const EyeBtn = ({ show, onPress }) => (
  <Pressable accessibilityLabel={show ? t("Ẩn mật khẩu") : t("Hiện mật khẩu")} onPress={onPress} style={{ width: 32, height: 32, alignItems: "center", justifyContent: "center" }}>
    <EyeIcon size={20} off={show} />
  </Pressable>
);

/** Full-frame loading screen after a successful login / register. */
function Splash() {
  const { width } = useWindowDimensions();
  const W = Math.min(width, 430);
  const x = useRef(new Animated.Value(0)).current;
  const pulse = useRef([0, 1, 2].map(() => new Animated.Value(1))).current;

  // film strip geometry: 3 frames visible, the one in the middle is "in the gate" (bigger, brighter)
  const N = IMG.loading.length;
  const frame = Math.round(W * 0.3);
  const pitch = frame + 14;
  const hole = pitch / 3; // 3 sprocket holes per frame, so one loop (N frames) lands on a hole boundary
  const band = 22;
  const stripH = frame + band * 2;
  const frames = N * 2; // two copies cover the screen at both ends of the loop
  const cx = width / 2;

  useEffect(() => {
    const scroll = Animated.loop(Animated.timing(x, { toValue: -N * pitch, duration: N * 800, easing: Easing.linear, useNativeDriver: true }));
    const ps = pulse.map((v, i) =>
      Animated.loop(Animated.sequence([Animated.delay(i * 150), Animated.timing(v, { toValue: 0.4, duration: 500, useNativeDriver: true }), Animated.timing(v, { toValue: 1, duration: 500, useNativeDriver: true })])),
    );
    scroll.start();
    ps.forEach((p) => p.start());
    return () => {
      scroll.stop();
      ps.forEach((p) => p.stop());
    };
  }, [x, pulse, N, pitch]);

  return (
    <View accessibilityLabel={t("Đang tải")} style={[s.splash, { gap: 28 }]}>
      <View style={{ width: "100%", height: stripH }}>
      <View style={{ width: "100%", height: stripH, backgroundColor: C.plum, overflow: "hidden" }}>
        <Animated.View style={{ width: frames * pitch, height: stripH, transform: [{ translateX: x }] }}>
          {/* sprocket holes along both edges */}
          {[0, 1].map((row) => (
            <View key={row} style={{ position: "absolute", left: 0, right: 0, [row ? "bottom" : "top"]: 0, height: band, flexDirection: "row", alignItems: "center" }}>
              {Array.from({ length: frames * 3 }, (_, i) => (
                <View key={i} style={{ width: hole, alignItems: "center" }}>
                  <View style={{ width: 12, height: 9, borderRadius: 3, backgroundColor: C.cream }} />
                </View>
              ))}
            </View>
          ))}
          {/* frames; each one swells and warms up while it passes the centre */}
          {Array.from({ length: frames }, (_, j) => {
            const peak = cx - (j * pitch + pitch / 2); // value of x at which this frame is centred
            const range = [peak - pitch, peak, peak + pitch];
            return (
              <Animated.View
                key={j}
                style={{
                  position: "absolute",
                  left: j * pitch + (pitch - frame) / 2,
                  top: band,
                  width: frame,
                  height: frame,
                  borderRadius: 10,
                  backgroundColor: C.peach,
                  overflow: "hidden",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: [{ scale: x.interpolate({ inputRange: range, outputRange: [0.9, 1, 0.9], extrapolate: "clamp" }) }],
                }}
              >
                <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: C.apricot, opacity: x.interpolate({ inputRange: range, outputRange: [0, 0.55, 0], extrapolate: "clamp" }) }]} />
                <Image source={IMG.loading[j % N]} resizeMode="contain" style={{ width: frame * 0.8, height: frame * 0.8 }} />
              </Animated.View>
            );
          })}
        </Animated.View>
      </View>

      {/* sits under the strip without pulling it off-centre */}
      <View style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: 24, alignItems: "center", gap: 12 }}>
        <T f="sansSB" style={{ fontSize: 16, color: C.plum }}>
          {t("Đang tải")}
        </T>
        <View style={{ flexDirection: "row", gap: 8 }}>
          {pulse.map((v, i) => (
            <Animated.View key={i} style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: C.terra, opacity: v }} />
          ))}
        </View>
      </View>
      </View>
    </View>
  );
}

/** "HOẶC" divider + Facebook / Google buttons under the login button. */
function SocialLogin() {
  const { compact } = useContext(AuthCtx);
  const btn = (icon, label, color) => (
    <ChunkyBtn style={{ flex: 1 }} bg={C.paper} edge={C.line} border h={compact ? 40 : 50} depth={3}>
      {icon}
      <T f="sansB" style={{ fontSize: 14, color, letterSpacing: 0.4 }}>
        {label.toUpperCase()}
      </T>
    </ChunkyBtn>
  );
  return (
    <>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View style={{ height: 1, flex: 1, backgroundColor: C.line }} />
        <T f="sansSB" style={{ fontSize: 14, color: C.plumMute, textTransform: "uppercase" }}>
          {t("hoặc")}
        </T>
        <View style={{ height: 1, flex: 1, backgroundColor: C.line }} />
      </View>
      <View style={{ flexDirection: "row", gap: 12 }}>
        {btn(<FacebookIcon size={22} />, "Facebook", "#1877f2")}
        {btn(<GoogleIcon size={20} />, "Google", C.plum2)}
      </View>
    </>
  );
}

const formGap = (compact, vh) => (compact ? clamp(6, vh * 0.08 - 47, 20) : clamp(12, vh * 0.02, 20));

function LoginForm({ active }) {
  const nav = useGo();
  const { compact, vh, setSplash, notify } = useContext(AuthCtx);
  const { login, user, pendingSave, showToast, rememberedEmail } = useStore();
  const [email, setEmail] = useState(rememberedEmail);
  const [remember, setRemember] = useState(true);
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({}); // { email, password, reset } → message, or true for the red border alone
  const [shake, setShake] = useState(0);
  const [forgot, setForgot] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [leaving, setLeaving] = useState(false);
  // the login form has fewer rows than sign-up: the difference goes into the gap above the login button so both tabs end level
  const { regH } = useContext(AuthCtx);
  const [loginH, setLoginH] = useState(0);
  const [spread, setSpread] = useState(0);
  useEffect(() => {
    if (!regH || !loginH || Math.abs(regH - loginH) < 2) return;
    setSpread((v) => clamp(0, v + (regH - loginH), 128));
  }, [regH, loginH]);
  const gap = formGap(compact, vh);

  // every mistake is told at the field itself, never in a dialog
  const fail = (next) => {
    setErrors(next);
    setShake((n) => n + 1);
  };
  const emailError = (v) => (!v.trim() ? t("Vui lòng nhập email.") : !validEmail(v) ? `${t("Email chưa đúng định dạng.")} ${t("Ví dụ: ban@gmail.com")}` : undefined);
  const toggleForgot = (on) => {
    setErrors({});
    if (on) setResetEmail((r) => r || email);
    setForgot(on);
  };
  const sendReset = () => {
    const reset = emailError(resetEmail);
    if (reset) return fail({ reset });
    Keyboard.dismiss();
    notify("Nếu email này đã đăng ký, bạn sẽ nhận được liên kết đặt lại mật khẩu.", "info", { title: "Đã gửi email" });
    toggleForgot(false);
  };
  const submit = () => {
    Keyboard.dismiss();
    const missing = { email: emailError(email), password: password ? undefined : t("Vui lòng nhập mật khẩu.") };
    if (missing.email || missing.password) return fail(missing);
    const account = login(email, password, remember);
    // which of the two is wrong is not said (that would tell strangers which emails have an account): both turn red
    if (!account) return fail({ email: true, password: t("Email hoặc mật khẩu không đúng.") });
    setLeaving(true);
    setSplash(true);
    setTimeout(() => {
      // a guest who logged in to save a word goes back to that line of the video (the word is saved by login())
      nav(!account.onboarded ? "/start" : pendingSave?.back ?? "/home", { reset: true });
      if (pendingSave) showToast(t("Đã lưu \"{w}\" vào Sổ từ", { w: pendingSave.item.text }));
    }, SPLASH_MS);
  };

  if (user && !leaving)
    return (
      <View style={{ paddingVertical: 32, alignItems: "center" }}>
        <T f="sansSB" style={{ textAlign: "center" }}>
          {t("Bạn đã đăng nhập bằng {email}", { email: user.email })}
        </T>
        <Btn block style={{ marginTop: 16 }} onPress={() => nav("/home", { reset: true })}>
          {t("Về Trang chủ")}
        </Btn>
      </View>
    );

  const textBtn = (label, onPress) => (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={10} style={{ alignSelf: "center" }}>
      <T f="sansB" style={{ fontSize: 14, color: C.terra }}>
        {t(label)}
      </T>
    </Pressable>
  );

  return (
    <>
      <Stack>
        <Fade on={forgot}>
          <Stagger active={active && forgot} style={{ gap }}>
            <T style={{ fontSize: 14, color: C.plum2 }}>{t("Nhập email đã đăng ký, chúng tôi sẽ gửi liên kết để đặt lại mật khẩu.")}</T>
            <Field
              label="Email"
              icon={<MailIcon size={20} />}
              error={errors.reset}
              shakeKey={forgot ? shake : 0}
              value={resetEmail}
              onChangeText={(v) => {
                setResetEmail(v);
                setErrors({});
              }}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="bobine@gmail.com"
              onSubmitEditing={sendReset}
            />
            <View style={{ gap: compact ? 8 : 12, paddingTop: compact ? 4 : 8 }}>
              <Cta onPress={sendReset}>
                {t("Gửi liên kết")}
              </Cta>
              {textBtn("Quay lại đăng nhập", () => toggleForgot(false))}
            </View>
          </Stagger>
        </Fade>
        <Fade on={!forgot}>
          <View onLayout={(e) => setLoginH(e.nativeEvent.layout.height)}>
          <Stagger active={active && !forgot} style={{ gap: gap + spread }}>
            {/* email, password and the forgot link stay together, spaced like the sign-up fields; only the buttons move down */}
            <View style={{ gap: compact ? clamp(6, vh * 0.05 - 30, 14) : gap }}>
              <Field
                label="Email"
                icon={<MailIcon size={20} />}
                error={errors.email}
                shakeKey={forgot || !errors.email ? 0 : shake}
                value={email}
                onChangeText={(v) => {
                  setEmail(v);
                  setErrors((e) => (e.email === true ? {} : { ...e, email: undefined }));
                }}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="off"
                textContentType="none"
                placeholder="bobine@gmail.com"
              />
              <Field
                label="Mật khẩu"
                icon={<LockIcon size={20} />}
                error={errors.password}
                shakeKey={forgot || !errors.password ? 0 : shake}
                value={password}
                onChangeText={(v) => {
                  setPassword(v);
                  setErrors((e) => (e.email === true ? {} : { ...e, password: undefined }));
                }}
                secureTextEntry={!show}
                autoCapitalize="none"
                autoComplete="off"
                textContentType="oneTimeCode"
                placeholder={t("Nhập mật khẩu")}
                onSubmitEditing={submit}
                right={<EyeBtn show={show} onPress={() => setShow((x) => !x)} />}
              />
              <View style={{ minHeight: 28, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: remember }} onPress={() => setRemember((v) => !v)} hitSlop={10} style={{ flexShrink: 1, flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Tick on={remember} />
                  <T f="sansM" style={{ flexShrink: 1, fontSize: 14, color: C.plum }}>
                    {t("Ghi nhớ đăng nhập")}
                  </T>
                </Pressable>
                {textBtn("Quên mật khẩu?", () => toggleForgot(true))}
              </View>
            </View>
            <View style={{ gap: compact ? 8 : 12, paddingTop: compact ? 4 : 8 }}>
              <Cta onPress={submit}>
                {t("Đăng nhập")}
              </Cta>
              <SocialLogin />
            </View>
          </Stagger>
          </View>
        </Fade>
      </Stack>
    </>
  );
}

/** Which input each error from `register()` belongs to. */
const REGISTER_ERRORS = {
  "Vui lòng nhập tên của bạn.": "name",
  "Email chưa đúng định dạng.": "email",
  "Email này đã được đăng ký.": "email",
  "Mật khẩu cần ít nhất 8 ký tự.": "password",
};

function RegisterForm({ active }) {
  const nav = useGo();
  const { compact, vh, setSplash, setRegH } = useContext(AuthCtx);
  const { register, pendingSave, showToast } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({}); // field → message, shown under that field
  const [shake, setShake] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [terms, setTerms] = useState(false);

  const fail = (next) => {
    setErrors(next);
    setShake((n) => n + 1);
  };
  /** Only the fields at fault turn red and shake, each with its own message underneath. */
  const fieldErr = (field) => ({ required: true, error: errors[field], shakeKey: errors[field] ? shake : 0 });
  const clear = (field) => setErrors((e) => (e[field] ? { ...e, [field]: undefined } : e));

  const submit = () => {
    Keyboard.dismiss();
    // all missing or wrong fields at once, so nobody fixes them one press at a time
    const bad = {
      name: name.trim() ? undefined : t("Vui lòng nhập tên của bạn."),
      email: !email.trim() ? t("Vui lòng nhập email.") : validEmail(email) ? undefined : `${t("Email chưa đúng định dạng.")} ${t("Ví dụ: ban@gmail.com")}`,
      password: !password ? t("Vui lòng nhập mật khẩu.") : password.length < 8 ? t("Mật khẩu cần ít nhất 8 ký tự.") : undefined,
      confirm: !confirm ? t("Vui lòng nhập lại mật khẩu.") : password !== confirm ? t("Mật khẩu nhập lại không khớp.") : undefined,
      terms: agreed ? undefined : t("Bạn cần đồng ý với điều khoản để tạo tài khoản."),
    };
    if (Object.values(bad).some(Boolean)) return fail(bad);
    const err = register(name, email, password);
    if (err) return fail({ [REGISTER_ERRORS[err] ?? "email"]: err === "Email này đã được đăng ký." ? `${t(err)} ${t("Bạn có thể đăng nhập luôn.")}` : t(err) });
    setLeaving(true);
    setSplash(true);
    setTimeout(() => {
      nav("/start", { reset: true }); // a new account has not done the survey yet
      if (pendingSave) showToast(t("Đã lưu \"{w}\" vào Sổ từ", { w: pendingSave.item.text }));
    }, SPLASH_MS);
  };

  return (
    <>
      {/* tighter than the login form on phones: five fields plus the terms row have to fit above the button */}
      <View onLayout={(e) => setRegH(e.nativeEvent.layout.height)}>
      <Stagger active={active} style={{ gap: compact ? clamp(6, vh * 0.05 - 30, 14) : formGap(compact, vh) }}>
        <Field label="Tên của bạn" icon={<UserIcon size={20} />} {...fieldErr("name")} value={name} onChangeText={(v) => (setName(v), clear("name"))} autoComplete="name" placeholder="Bobine" />
        <Field
          label="Email"
          icon={<MailIcon size={20} />}
          {...fieldErr("email")}
          value={email}
          onChangeText={(v) => (setEmail(v), clear("email"))}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="off"
          textContentType="none"
          placeholder="bobine@gmail.com"
        />
        <Field
          label="Mật khẩu"
          icon={<LockIcon size={20} />}
          {...fieldErr("password")}
          value={password}
          onChangeText={(v) => (setPassword(v), clear("password"))}
          secureTextEntry={!show}
          autoCapitalize="none"
          autoComplete="off"
          textContentType="oneTimeCode"
          placeholder={t("Ít nhất 8 ký tự")}
          right={<EyeBtn show={show} onPress={() => setShow((x) => !x)} />}
        />
        <Field
          label="Nhập lại mật khẩu"
          icon={<LockIcon size={20} />}
          {...fieldErr("confirm")}
          value={confirm}
          onChangeText={(v) => (setConfirm(v), clear("confirm"))}
          secureTextEntry={!showConfirm}
          autoCapitalize="none"
          autoComplete="off"
          textContentType="oneTimeCode"
          placeholder={t("Nhập lại mật khẩu")}
          onSubmitEditing={submit}
          right={<EyeBtn show={showConfirm} onPress={() => setShowConfirm((x) => !x)} />}
        />
        {/* ticking opens the terms, so they are on screen before anyone agrees; tapping a ticked box clears it */}
        <View>
        <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: agreed }} onPress={() => (agreed ? setAgreed(false) : (Keyboard.dismiss(), setTerms(true)))} hitSlop={8} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Tick on={agreed} bad={!!errors.terms} />
          <T style={{ flex: 1, fontSize: 13.5, color: C.plum2 }}>
            {t("Tôi đồng ý với")}{" "}
            <T f="sansB" style={{ fontSize: 13.5, color: C.terra, textDecorationLine: "underline" }} onPress={() => setTerms(true)}>
              {t("Điều khoản sử dụng")}
            </T>
            <T f="sansB" style={{ fontSize: 13.5, color: C.bad }}> *</T>
          </T>
        </Pressable>
        {errors.terms && <FieldError>{errors.terms}</FieldError>}
        </View>
        <View style={{ paddingTop: compact ? 4 : 8 }}>
          <Cta onPress={submit}>
            {t("Tạo tài khoản")}
          </Cta>
        </View>
      </Stagger>
      </View>
      <TermsModal visible={terms} onClose={() => setTerms(false)} onAgree={() => (setAgreed(true), clear("terms"), setTerms(false))} />
    </>
  );
}

const s = StyleSheet.create({
  tick: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, alignItems: "center", justifyContent: "center" },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: C.cream, paddingHorizontal: 20, ...shadowSheet },
  close: { position: "absolute", zIndex: 10, backgroundColor: C.plum, alignItems: "center", justifyContent: "center" },
  tabs: { flexDirection: "row", borderRadius: 10, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, padding: 3 },
  tabHl: { position: "absolute", top: 3, bottom: 3, left: 3, borderRadius: 8, backgroundColor: C.peach },
  box: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 10, borderWidth: 1.5, backgroundColor: C.paper, paddingHorizontal: 14 },
  input: { flex: 1, minWidth: 0, fontSize: 16, fontFamily: F.sans, color: C.plum, paddingVertical: 0, ...(Platform.OS === "web" ? { outlineStyle: "none" } : null) },
  splash: { flex: 1, zIndex: 50, alignItems: "center", justifyContent: "center", gap: 20, backgroundColor: C.cream },
});
