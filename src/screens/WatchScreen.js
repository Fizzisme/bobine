import { memo, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ActivityIndicator, Animated, BackHandler, Image, Keyboard, Linking, PanResponder, Platform, Pressable, ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from "react-native";
import { Captions, Check, ChevronLeft, ChevronRight, Gauge, Settings, ExternalLink, Maximize, Minimize, Pause, Play, RotateCcw, ScrollText, Underline, Volume2 } from "lucide-react-native";
import { C, F, IMG, RATIO, TAG, shadowFloat } from "../theme";
import { BackBtn, CloseBtn, Header, Holes, IconBtn, Pop, Press, Ribbon, T, clamp, useVW } from "../components/ui";
import { useRoute } from "@react-navigation/native";
import { SvgXml } from "react-native-svg";
import { NAV_ICON, SearchIcon } from "../components/icons";
import YTPlayer from "../components/YTPlayer";
import ScriptWheel from "../components/ScriptWheel";
import AnalysisSheet from "../components/AnalysisSheet";
import { getVideo, ipaOf, lookup, normalize, stripWord } from "../lib/data";
import { lookupRemote } from "../lib/lookup";
import { speak } from "../lib/speech";
import { ctxOf, fmtTime, useStore } from "../lib/store";
import { useBack, useGo } from "../lib/nav";
import { t } from "../lib/i18n";
import { NAV_BAR_H, navGone, setImmersive, setNavHidden, useNavCollapsed } from "../lib/immersive";
import * as ScreenOrientation from "expo-screen-orientation";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
// chip label · menu label (translated via t() when rendered)
const SUB_MODES = [
  { chip: "EN + VI", label: "Song ngữ EN + VI" },
  { chip: "EN", label: "Chỉ tiếng Anh" },
  { chip: "VI", label: "Chỉ tiếng Việt" },
  { chip: "Tắt", label: "Tắt phụ đề" },
];
const POP_W = 184;
const POP_EXTRA = 80; // phrase row around the text: padding 24 + borders 3 + gap 8 + speak button 34 + slack (Android draws a few px wider than it measures)
const MENU_W = 236;

export default function WatchScreen({ route }) {
  const { id, t: startAt, k } = route.params ?? {};
  const video = getVideo(id);
  if (!video)
    return (
      <View style={{ flex: 1 }}>
        <Header />
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <T f="dispSB" style={{ fontSize: 20 }}>
            {t("Không tìm thấy video")}
          </T>
        </View>
      </View>
    );
  return <Watch key={`${id}-${k ?? ""}`} video={video} startParam={startAt} />;
}

function Watch({ video, startParam }) {
  const go = useGo();
  const back = useBack();
  const { width: frameW } = useVW();
  const { user, settings, progress, setProgress, save, unsave, isSaved, showToast, saved, addContext, removeContext, askToSave, tipSeen, markTip, setSettings } = useStore();
  const tapTip = !tipSeen("watch-tap"); // first visit: the mascot says words can be tapped

  const [startT] = useState(() => {
    if (startParam !== undefined && Number.isFinite(startParam)) return Math.min(Math.max(0, startParam), video.duration - 1);
    const p = progress[video.id] ?? 0;
    return p >= video.duration - 1 ? 0 : p;
  });
  // The player clock lives in a tiny store, not in state: it ticks 5×/s and re-rendering the whole screen that often
  // kept the JS thread busy (taps on subtitles felt slow). Only the time label and the scrubber follow it; the screen
  // re-renders when the playing line (cur) changes.
  const clock = useMemo(() => makeClock(startT), []);
  const lineAt = (x) => {
    let c = -1;
    video.lines.forEach((l, i) => {
      if (l.t <= x) c = i;
    });
    return c;
  };
  const [cur, setCur] = useState(() => lineAt(startT));
  const setTime = (x) => {
    clock.set(x);
    setCur(lineAt(x));
  };
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [vidErr, setVidErr] = useState(false); // the player failed (offline, video removed…): offer "Thử lại"
  const [attempt, setAttempt] = useState(0); // bumped by "Thử lại": remounts the player
  const [started, setStarted] = useState(false); // until the first frame plays, our poster hides YouTube's cue screen
  const [ad, setAd] = useState(false); // a YouTube ad is running (it labels itself): its "Skip" button must stay tappable
  const [speed, setSpeed] = useState(1);
  const [full, setFull] = useState(false);
  const [script, setScript] = useState(false); // full screen: the script wheel on the right
  const [menu, setMenu] = useState(null); // settings menu page: "root" | "speed" | "subs"
  const [tagsOn, setTagsOn] = useState(true); // colored grammar / word-class underlines
  const [subIdx, setSubIdx] = useState(settings.showEn && settings.showVi ? 0 : settings.showEn ? 1 : settings.showVi ? 2 : 3);
  const [look, setLook] = useState(null);
  const [phraseW, setPhraseW] = useState(null); // measured one-line width of the tapped phrase
  const [remote, setRemote] = useState(null);
  const [sheet, setSheet] = useState(false);
  // the analysis sheet can be dragged up over the video to show more of the analysis (0 = half-way up the picture, 1 = full)
  const [sheetBig, setSheetBig] = useState(false);
  const sheetGrow = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (sheet) return;
    setSheetBig(false);
    sheetGrow.setValue(0);
  }, [sheet, sheetGrow]);
  // the bottom tab bar is out of the way while the sheet is open (and always comes back when the screen goes)
  useEffect(() => {
    setNavHidden(sheet);
    return () => setNavHidden(false);
  }, [sheet]);
  // While the sheet is open the tab bar gives up its room (inside the tabs only: "Player" has none). Only the sheet
  // uses it: the screen behind is padded by the same amount, so nothing on it moves.
  const navCollapsed = useNavCollapsed();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const navRoom = navCollapsed && route.name === "Watch" ? NAV_BAR_H + insets.bottom : 0;
  // the bottom buttons slide down and up together with the tab bar (same value, same distance)
  const barRide = route.name === "Watch" ? { transform: [{ translateY: navGone.interpolate({ inputRange: [0, 1], outputRange: [0, NAV_BAR_H + insets.bottom] }) }] } : null;
  const settleSheet = (big) => {
    setSheetBig(big);
    Animated.timing(sheetGrow, { toValue: big ? 1 : 0, duration: 200, useNativeDriver: false }).start();
  };
  const [searchOpen, setSearchOpen] = useState(false);
  const [barOpen, setBarOpen] = useState(true); // "Phân tích câu" + save bar; folds into a small round button to give the script the room
  const [query, setQuery] = useState("");

  const areaRef = useRef(null);
  const areaH = useRef(0);
  const listRef = useRef(null);
  const listH = useRef(0);
  const lineY = useRef({});
  const playerRef = useRef(null);
  const boxRef = useRef(null);
  // the title ribbon shows for a moment when the video opens, then folds away so the script gets the room (1 = shown, 0 = gone)
  const titleShow = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const id = setTimeout(() => Animated.timing(titleShow, { toValue: 0, duration: 450, useNativeDriver: false }).start(), 2800);
    return () => clearTimeout(id);
  }, [titleShow]);
  const [root, setRoot] = useState({ w: 0, h: 0 });
  const [barH, setBarH] = useState(64);
  const win = useWindowDimensions();
  const short = win.height < 740;
  const barBottom = useRef(0);
  const headerH = useRef(0);
  const resumeAfter = useRef(false);
  const skipPolls = useRef(0);
  const setProgressRef = useRef(setProgress);
  useEffect(() => {
    setProgressRef.current = setProgress;
  });

  // mirror the player's clock into React state
  useEffect(() => {
    if (!ready) return;
    const poll = setInterval(() => {
      if (skipPolls.current > 0) {
        skipPolls.current -= 1;
        return;
      }
      playerRef.current
        ?.getCurrentTime()
        .then((x) => typeof x === "number" && Number.isFinite(x) && setTime(x))
        .catch(() => {});
    }, 200);
    return () => clearInterval(poll);
  }, [ready]);

  // no ready signal at all (offline: the player page never loads) counts as an error too
  useEffect(() => {
    if (ready || vidErr) return;
    const h = setTimeout(() => setVidErr(true), 15000);
    return () => clearTimeout(h);
  }, [ready, vidErr, attempt]);
  const retryVideo = () => {
    setVidErr(false);
    setReady(false);
    setBuffering(false);
    setPlaying(false);
    setStarted(false);
    setAttempt((a) => a + 1);
  };

  // remember where the learner stopped
  useEffect(() => {
    const flush = () => setProgressRef.current(video.id, clock.get() >= video.duration - 1 ? 0 : clock.get());
    const h = setInterval(flush, 4000);
    return () => {
      clearInterval(h);
      flush();
    };
  }, [video.id, video.duration]);

  const line = video.lines[Math.max(cur, 0)];

  // keep the playing line in view when it changes (skip while a lookup card is anchored to the list; closing the card
  // does not scroll — the learner stays where they were reading)
  const lookOpen = useRef(false);
  lookOpen.current = !!look;
  useEffect(() => {
    if (lookOpen.current || cur < 0) return;
    const y = lineY.current[cur];
    if (!y || !listRef.current) return;
    listRef.current.scrollTo({ y: Math.max(0, y.y - listH.current / 2 + y.h / 2), animated: true });
  }, [cur]);

  const play = () => {
    playerRef.current?.play();
    setPlaying(true);
  };
  const pause = () => {
    playerRef.current?.pause();
    setPlaying(false);
  };
  const seek = (x0) => {
    const x = Math.min(Math.max(0, x0), video.duration);
    skipPolls.current = 4; // ignore the next few clock readings so the slider doesn't jump back
    playerRef.current?.seekTo(x);
    setTime(x);
  };
  const togglePlay = () => {
    resumeAfter.current = false;
    if (playing) pause();
    else {
      if (clock.get() >= video.duration - 0.5) {
        // replay from the end: let the seek land first — a play that arrives before it leaves the player paused at 0
        seek(0);
        setPlaying(true);
        setTimeout(play, 400);
      } else play();
    }
  };

  const closeLook = () => {
    setLook(null);
    if (resumeAfter.current) {
      resumeAfter.current = false;
      play();
    }
  };
  const openSheet = () => {
    // not closeLook(): that would resume the video right before we pause it again
    const wasPlaying = playing || resumeAfter.current;
    setLook(null);
    resumeAfter.current = wasPlaying;
    pause();
    setSheet(true);
  };
  const closeSheet = () => {
    setSheet(false);
    if (resumeAfter.current) {
      resumeAfter.current = false;
      play();
    }
  };

  /** Anchor the lookup card under (or above) the tapped word. */
  // tag: { kind, vi, note, r } when an underlined phrase was tapped (the card then shows that phrase, not a word)
  // box: the tapped phrase's { x, y, w, h } in page coordinates (measured), else the touch point is used
  const onWord = (e, li, wi, text, tag, box) => {
    const { pageX, pageY } = e.nativeEvent;
    if (tapTip) markTip("watch-tap"); // they found it
    // measure (page coordinates), not measureInWindow: on Android the window origin can sit below the status bar,
    // which shifted the card down over the tapped word
    (full ? boxRef : areaRef).current?.measure((_x, _y, aw, ah, ax, ay) => {
      const cx = (box ? box.x + box.w / 2 : pageX) - ax;
      const top = (box ? box.y : pageY - 12) - ay;
      const bottom = (box ? box.y + box.h : pageY + 12) - ay;
      const cardH = tag ? 326 : 236;
      // open above the word when there is room there, else below it; the arrow always points at the word
      const above = top - 12 - cardH > 0 || bottom + 12 + cardH > ah;
      // pause while the card is open (always in full screen, where the card covers the picture); resume on close
      if (playing && (settings.autoPause || full)) {
        resumeAfter.current = true;
        pause();
      }
      // left/arrow are worked out at render: a long phrase widens the card (see popGeo), so the width isn't known yet
      setPhraseW(null);
      setLook({ li, wi, text, tag, cx, aw, pos: above ? { bottom: ah - top + 12 } : { top: bottom + 12 } });
    });
  };

  // words missing from the built-in dictionary are looked up online
  const lookKey = look && !look.tag ? normalize(look.text) : "";
  const local = lookKey ? lookup(look.text) : null;
  const [lookTry, setLookTry] = useState(0); // bumped by "Thử lại" after a network failure
  useEffect(() => {
    if (!lookKey || lookup(lookKey)) return;
    let alive = true;
    setRemote(null);
    lookupRemote(lookKey).then(
      (entry) => alive && setRemote({ key: lookKey, entry }),
      () => alive && setRemote({ key: lookKey, entry: null, offline: true }),
    );
    return () => {
      alive = false;
    };
  }, [lookKey, lookTry]);
  // undefined = still loading, null = not found (or the network failed: lookOffline)
  const found = local ?? (remote?.key === lookKey ? remote.entry : undefined);
  // the online dictionary often has no phonetics (e.g. "potatoes"): our own table fills them in
  const entry = found && !found.ipa ? { ...found, ipa: ipaOf(lookKey) } : found;
  const tagIpa = look?.tag ? ipaOf(look.text) : undefined;
  const lookOffline = !local && remote?.key === lookKey && !!remote.offline;

  // `ln`: the subtitle line the item comes from. A tapped word or phrase must keep ITS line (look.li), not the line
  // the video happens to be on: otherwise the notebook and the flashcard clip show the wrong sentence.
  const mkSaved = (kind, text, vi, extra = {}, ln = line) => ({
    id: `${kind}:${text.toLowerCase()}`,
    text,
    kind,
    vi,
    sentence: ln.en,
    sentenceVi: ln.vi,
    videoId: video.id,
    time: ln.t,
    thumb: video.img,
    savedAt: 0, // stamped when actually saved
    due: true,
    ...extra,
  });

  const toggleSaved = (item) => {
    if (!user) {
      // keep the item and this line: after logging in it is saved and the video reopens here
      const login = () => {
        askToSave(item, `/watch/${item.videoId}?t=${item.time}`);
        go("/login");
      };
      showToast(t("Đăng nhập để lưu vào Sổ từ"), login, t("Đăng nhập"));
      return;
    }
    if (isSaved(item.id)) unsave(item.id);
    else {
      save(item);
      // a sentence is saved from a button away from the text: say which one went into the notebook
      if (item.kind === "sentence") showToast(t("Đã lưu câu: “{s}”", { s: item.text.length > 48 ? `${item.text.slice(0, 46)}…` : item.text }));
    }
  };

  /**
   * Save button of the lookup card. A word already saved from ANOTHER line offers to keep this line too, as another
   * context of the same notebook item ("Lưu thêm ngữ cảnh này"); such a line then shows "Đã lưu ngữ cảnh ✓", and
   * tapping it again drops only that context.
   */
  const saveWordBtn = (item, label) => {
    const have = saved.find((x) => x.id === item.id);
    const where = ctxOf(have, item);
    if (have && !where) {
      const n = 2 + (have.contexts?.length ?? 0);
      return (
        <View style={{ marginTop: 8 }}>
          <T style={{ fontSize: 12.5, lineHeight: 17, color: C.plumMute }}>{t("Bạn đã lưu từ này ở câu khác.")}</T>
          <Press
            accessibilityLabel={t("Lưu thêm ngữ cảnh này")}
            onPress={() => {
              if (!user) return toggleSaved(item);
              addContext(item.id, item);
              showToast(t("Đã thêm ngữ cảnh thứ {n} cho “{w}”", { n, w: have.text }));
            }}
            style={[s.saveWord, { marginTop: 6, flexDirection: "row", gap: 8, paddingHorizontal: 14, backgroundColor: C.peach2 }]}
          >
            <SvgXml xml={NAV_ICON.save.off} width={22} height={22} />
            <T f="dispSB" numberOfLines={1} style={{ fontSize: 17, textTransform: "uppercase", color: C.terra }}>
              {t("Lưu ngữ cảnh")}
            </T>
          </Press>
        </View>
      );
    }
    return (
      <Press
        onPress={() => {
          if (where !== "extra") return toggleSaved(item);
          removeContext(item.id, item);
          showToast(t("Đã bỏ ngữ cảnh này khỏi “{w}”", { w: have.text }));
        }}
        style={[s.saveWord, have ? { borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper } : { backgroundColor: C.terra }]}
      >
        <T f="dispSB" style={{ fontSize: 17, textTransform: "uppercase", color: have ? C.plum : C.cream }}>
          {where === "extra" ? t("Đã lưu ngữ cảnh ✓") : have ? t("Đã lưu ✓") : label}
        </T>
      </Press>
    );
  };

  const sentenceItem = mkSaved("sentence", line.en, line.vi);
  const lookLine = look ? video.lines[look.li] ?? line : line;
  const phraseItem = look?.tag ? mkSaved(look.text.includes(" ") || look.tag.kind === "gram" ? "phrase" : "word", look.text, look.tag.vi, { ipa: tagIpa, ...(look.tag.pos && { pos: look.tag.pos }) }, lookLine) : null;
  const wordItem = entry && look && !look.tag ? mkSaved("word", lookKey, entry.vi, { id: `word:${lookKey}`, ipa: entry.ipa, pos: entry.pos }, lookLine) : null;

  // latest handlers for the memoized subtitle rows (so a tap only re-renders the rows whose props changed)
  const act = useRef({});
  // tapping a line plays from it. From a search result: close the search, show the whole script again scrolled to
  // that line, and keep the video going from there
  const pickLine = (x, i) => {
    seek(x);
    if (!term) return;
    Keyboard.dismiss();
    setSearchOpen(false);
    setQuery("");
    play();
    jumpTo.current = i; // scrolled to once the whole script is laid out again (onContentSizeChange below)
  };
  const jumpTo = useRef(-1);
  const afterJump = () => {
    const i = jumpTo.current;
    const y = lineY.current[i];
    if (i < 0 || !y) return;
    jumpTo.current = -1;
    listRef.current?.scrollTo({ y: Math.max(0, y.y - listH.current / 2 + y.h / 2), animated: false });
  };
  // bookmark on the playing row: saves THAT line, even if the video moves on while the finger travels
  const saveLine = (i) => {
    const l = video.lines[i];
    toggleSaved(mkSaved("sentence", l.en, l.vi, {}, l));
  };
  act.current = { pickLine, onWord, lineY, saveLine };

  const term = normalize(query.replace(/\s+/g, ""));
  const visible = video.lines.map((l, i) => ({ l, i })).filter(({ l }) => !term || normalize(`${l.en}${l.vi}`.replace(/\s+/g, "")).includes(term));
  const showEn = subIdx === 0 || subIdx === 1;
  const showVi = subIdx === 0 || subIdx === 2;
  const hasTags = useMemo(() => video.lines.some((l) => l.tags), [video]);
  // Full screen. Web: the browser Fullscreen API on the player box. Phone: the screen turns to landscape and the box
  // covers it (tab bar / status bar hidden by the immersive flag). Either way the player stays mounted — no reload.
  const web = Platform.OS === "web";
  const lock = (o) => ScreenOrientation.lockAsync(o).catch(() => {});
  const enterFull = () => {
    setMenu(null);
    if (web) boxRef.current?.requestFullscreen?.().catch(() => {});
    else lock(ScreenOrientation.OrientationLock.LANDSCAPE);
    setImmersive(true);
    setFull(true);
  };
  const exitFull = () => {
    setMenu(null);
    if (web && document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    if (!web) lock(ScreenOrientation.OrientationLock.PORTRAIT_UP);
    setImmersive(false);
    setFull(false);
  };
  useEffect(() => {
    if (!web) return;
    const sync = () => {
      if (document.fullscreenElement) return;
      setImmersive(false); // left with Esc
      setFull(false);
    };
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, [web]);
  useEffect(() => {
    if (!full || web) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      exitFull();
      return true;
    });
    return () => sub.remove();
  });
  // Android Back closes the analysis sheet first instead of leaving the screen
  useEffect(() => {
    if (!sheet || web) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      closeSheet();
      return true;
    });
    return () => sub.remove();
  });
  useEffect(
    () => () => {
      setImmersive(false);
      if (Platform.OS !== "web") ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
    },
    [],
  );

  // the stage the picture lives on: the screen column, or (full screen) the landscape screen
  // phone: the app draws edge to edge, so keep clear of the system bars (on a side or at the bottom in landscape)
  const stageW = full ? (web ? win.width : root.w - insets.left - insets.right) : frameW;
  const stageH = full ? (web ? win.height : root.h - insets.bottom) : 0;
  // script wheel (full screen only): a column on the right; the picture fits the space left of it
  const scriptOn = full && script;
  const panelW = scriptOn ? Math.round(clamp(230, stageW * 0.34, 360)) : 0;
  // full-bleed 16:9 picture; controls sit in the plum bar under it (full screen: letterboxed above the bar)
  const vidW = full ? Math.min(stageW - panelW, ((stageH - barH) * 16) / 9) : frameW;
  const vidH = Math.round((vidW * 9) / 16);
  // the analysis sheet follows the finger between its two sizes: `dy` is the finger's travel since the drag began
  const sheetPos = (dy) => Math.min(1, Math.max(0, (sheetBig ? 1 : 0) - dy / (19 + Math.round(vidH / 2))));
  const resizeSheet = (dy) => sheetGrow.setValue(sheetPos(dy));
  // let go: a flick decides the size, otherwise whichever is nearer
  const resizeSheetEnd = (dy, vy) => settleSheet(Math.abs(vy) > 0.5 ? vy < 0 : sheetPos(dy) > 0.5);
  const sentenceSaved = isSaved(sentenceItem.id);

  // settings menu (gear in the control bar): page 1 lists Tốc độ phát / Phụ đề with their current value,
  // tapping one opens its options; picking an option applies it and closes the menu
  const speedLabel = (v) => (v === 1 ? t("Bình thường") : `${v}×`);
  const pick = (kind, v) => {
    if (kind === "speed") {
      setSpeed(v);
      playerRef.current?.setRate(v);
    } else {
      setSubIdx(v);
      // remembered: the next video opens with the same subtitles (the same switches as Cài đặt → Phụ đề)
      setSettings({ showEn: v === 0 || v === 1, showVi: v === 0 || v === 2 });
    }
    setMenu(null);
  };
  const menuPos = full
    ? { bottom: barH - 6 + (web ? 0 : insets.bottom), right: 8 + (web ? 0 : insets.right) }
    : { top: headerH.current + barBottom.current - 4, right: 8 };
  const menuEl = menu && (
    <>
      <Pressable accessibilityLabel={t("Đóng")} onPress={() => setMenu(null)} style={[StyleSheet.absoluteFill, { zIndex: 30, elevation: 30 }]} />
      <Pop k={menu} accessibilityRole="menu" style={[s.menu, menuPos]}>
        {menu === "root" ? (
          <>
            <T f="sansSB" style={s.menuHead}>
              {t("Cài đặt video").toUpperCase()}
            </T>
            {[
              { id: "speed", icon: Gauge, label: t("Tốc độ phát"), value: `${speed}×` },
              { id: "subs", icon: Captions, label: t("Phụ đề"), value: t(SUB_MODES[subIdx].chip) },
              ...(hasTags ? [{ id: "tags", icon: Underline, label: t("Gạch chân màu"), value: tagsOn ? t("Bật") : t("Tắt"), toggle: true }] : []),
            ].map((r) => (
              <Press key={r.id} accessibilityRole={r.toggle ? "switch" : "menuitem"} accessibilityState={r.toggle ? { checked: tagsOn } : undefined} accessibilityLabel={`${r.label}: ${r.value}`} onPress={() => (r.toggle ? setTagsOn(!tagsOn) : setMenu(r.id))} style={s.menuItem}>
                <r.icon size={18} color={C.plum} />
                <T numberOfLines={1} style={{ flex: 1, fontSize: 15 }}>
                  {r.label}
                </T>
                <T f="sansSB" style={{ fontSize: 14, color: C.terra }}>
                  {r.value}
                </T>
                {r.toggle ? <View style={{ width: 16 }} /> : <ChevronRight size={16} color={C.plumMute} />}
              </Press>
            ))}
            {/* video credit: lives here instead of a line under the subtitles, which small phones need for the script */}
            <Press
              accessibilityRole="link"
              accessibilityLabel={t("Nguồn: {source} trên YouTube", { source: video.source })}
              onPress={() => {
                setMenu(null);
                Linking.openURL(`https://www.youtube.com/watch?v=${video.id}`);
              }}
              style={[s.menuItem, s.menuSource]}
            >
              <ExternalLink size={16} color={C.plumMute} />
              <T numberOfLines={1} style={{ flex: 1, fontSize: 13, color: C.plumMute }}>
                {t("Nguồn:")} {video.source} · YouTube
              </T>
            </Press>
          </>
        ) : (
          <>
            <Press accessibilityLabel={t("Quay lại")} onPress={() => setMenu("root")} style={[s.menuItem, s.menuBack]}>
              <ChevronLeft size={18} color={C.plum} />
              <T f="sansSB" style={{ flex: 1, fontSize: 15 }}>
                {menu === "speed" ? t("Tốc độ phát") : t("Phụ đề")}
              </T>
            </Press>
            {(menu === "speed" ? SPEEDS.map((v) => ({ key: v, label: speedLabel(v), on: v === speed })) : SUB_MODES.map((m, i) => ({ key: i, label: t(m.label), on: i === subIdx }))).map((o) => (
              <Press key={o.key} accessibilityRole="menuitem" accessibilityState={{ selected: o.on }} onPress={() => pick(menu, o.key)} style={[s.menuItem, o.on && { backgroundColor: C.peach2 }]}>
                <T f={o.on ? "sansSB" : "sans"} style={{ flex: 1, fontSize: 15, color: o.on ? C.terra : C.plum }}>
                  {o.label}
                </T>
                {o.on && <Check size={18} color={C.terra} />}
              </Press>
            ))}
          </>
        )}
      </Pop>
    </>
  );
  // card width: POP_W, or wider so a long phrase stays on one line (capped at the area width, then it wraps)
  const phraseSize = look?.tag && look.text.length > 14 ? 22 : 28;
  const popGeo = look && (() => {
    const w = Math.max(POP_W, Math.min(look.aw - 16, Math.ceil((phraseW || 0) + POP_EXTRA)));
    const left = Math.min(Math.max(8, look.cx - w / 2), look.aw - w - 8);
    return { w, left, arrowX: Math.min(Math.max(16, look.cx - left), w - 16) };
  })();
  const lookCard = look && (
    <>
        <Pressable accessibilityLabel={t("Đóng tra từ")} onPress={closeLook} style={[StyleSheet.absoluteFill, { zIndex: full ? 40 : 7, elevation: full ? 40 : 0 }]} />
        {look.tag && phraseW == null && (
          // invisible one-line copy of the phrase, measured once to size the card
          <View pointerEvents="none" style={{ position: "absolute", left: 0, top: 0, opacity: 0 }}>
            <T f="dispB" numberOfLines={1} onLayout={(e) => setPhraseW(e.nativeEvent.layout.width)} style={{ fontSize: phraseSize, lineHeight: phraseSize + 4 }}>
              {look.text}
            </T>
          </View>
        )}
        {(!look.tag || phraseW != null) && (
        <Pop k={`${look.li}-${look.wi}`} accessibilityLabel={t("Nghĩa của {text}", { text: look.text })} style={[s.pop, { width: popGeo.w, left: popGeo.left, ...look.pos }, full && { zIndex: 41, elevation: 41 }]}>
          <CloseBtn size={28} onPress={closeLook} hitSlop={8} style={s.popClose} />
          <View style={[s.arrow, "top" in look.pos ? { top: -9, borderLeftWidth: 1.5, borderTopWidth: 1.5 } : { bottom: -9, borderRightWidth: 1.5, borderBottomWidth: 1.5 }, { left: popGeo.arrowX - 7 }]} />
          {look.tag ? (
            <>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <T f="dispB" textBreakStrategy="simple" style={{ flexShrink: 1, fontSize: phraseSize, lineHeight: phraseSize + 4 }}>
                  {look.text}
                </T>
                <Press accessibilityLabel={t("Nghe phát âm")} onPress={() => speak(look.text)} hitSlop={6} style={s.speakSm}>
                  <Volume2 size={18} color={C.cream} />
                </Press>
              </View>
              {tagIpa && <T style={{ marginTop: 6 }}>/{tagIpa}/</T>}
              {/* room under the headword and its sound button, chips on one line */}
              <View style={{ marginTop: 10, flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
                <View style={s.tagKind}>
                  <TagLine kind={look.tag.kind} width={16} />
                  <T f="sansSB" style={{ fontSize: 12.5 }}>
                    {t(TAG_LABEL[look.tag.kind])}
                  </T>
                </View>
                {!!look.tag.pos && (
                  <View style={[s.pos, { marginTop: 0 }]}>
                    <T f="sansSB" style={{ fontSize: 12.5 }}>
                      {t(look.tag.pos)}
                    </T>
                  </View>
                )}
              </View>
              <T f="sansSB" style={{ marginTop: 8, fontSize: 19, lineHeight: 23 }}>
                {look.tag.vi}
              </T>
              {look.tag.note && <T style={{ marginTop: 6, fontSize: 12.5, lineHeight: 17, color: C.plumMute }}>{look.tag.note}</T>}
              {saveWordBtn(phraseItem, phraseItem.kind === "phrase" ? t("Lưu cụm từ") : t("Lưu từ"))}
            </>
          ) : entry ? (
            <>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <T f="dispB" style={{ flexShrink: 1, fontSize: 30, lineHeight: 34 }}>
                  {entry.word}
                </T>
                <Press accessibilityLabel={t("Nghe phát âm")} onPress={() => speak(entry.word)} hitSlop={6} style={s.speakSm}>
                  <Volume2 size={18} color={C.cream} />
                </Press>
              </View>
              {entry.ipa && <T style={{ marginTop: 6 }}>/{entry.ipa}/</T>}
              <View style={[s.pos, { marginTop: 10 }]}>
                <T f="sansSB" style={{ fontSize: 12.5 }}>
                  {t(entry.pos)}
                </T>
              </View>
              <T f="sansSB" style={{ marginTop: 8, fontSize: 19, lineHeight: 23 }}>
                {entry.vi}
              </T>
              {entry.ex && (
                <T style={{ marginTop: 6, fontSize: 12.5 }}>
                  <T style={{ fontSize: 12.5, color: C.plumMute }}>{t("Ví dụ:")}</T> <T f="sansB" style={{ fontSize: 12.5 }}>{entry.ex}</T>
                </T>
              )}
              {wordItem && saveWordBtn(wordItem, t("Lưu từ"))}
            </>
          ) : (
            <View style={{ paddingVertical: 4 }}>
              <T f="dispB" style={{ fontSize: 30, lineHeight: 34 }}>
                {stripWord(look.text)}
              </T>
              {entry === undefined ? (
                <Skeleton label={t("Đang tra từ…")} />
              ) : lookOffline ? (
                <View accessibilityRole="alert">
                  <T style={{ marginTop: 8, fontSize: 14, lineHeight: 19, color: C.plumMute }}>{t("Mất kết nối mạng nên chưa tra được từ này.")}</T>
                  <Press onPress={() => setLookTry((n) => n + 1)} style={[s.saveWord, { flexDirection: "row", gap: 6, backgroundColor: C.terra }]}>
                    <RotateCcw size={16} color={C.cream} />
                    <T f="dispSB" style={{ fontSize: 17, textTransform: "uppercase", color: C.cream }}>
                      {t("Thử lại")}
                    </T>
                  </Press>
                </View>
              ) : (
                <T style={{ marginTop: 8, fontSize: 14, color: C.plumMute }}>{t("Chưa tìm thấy nghĩa của từ này.")}</T>
              )}
            </View>
          )}
        </Pop>
        )}
    </>
  );

  const fsBtn = (
    <Press accessibilityLabel={full ? t("Thoát toàn màn hình") : t("Toàn màn hình")} onPress={full ? exitFull : enterFull} hitSlop={7} style={s.ctrlBtn}>
      {full ? <Minimize size={18} color={C.cream} /> : <Maximize size={18} color={C.cream} />}
    </Press>
  );
  const scriptBtn = (
    <Press accessibilityLabel={script ? t("Ẩn script") : t("Hiện script")} accessibilityState={{ expanded: script }} onPress={() => setScript(!script)} hitSlop={7} style={[s.ctrlBtn, script && { backgroundColor: C.cream }]}>
      <ScrollText size={18} color={script ? C.plum : C.cream} />
    </Press>
  );
  const gearBtn = (
    <Press accessibilityLabel={t("Cài đặt video")} accessibilityState={{ expanded: !!menu }} onPress={() => setMenu(menu ? null : "root")} hitSlop={7} style={[s.ctrlBtn, menu && { backgroundColor: C.cream }]}>
      <Settings size={18} color={menu ? C.plum : C.cream} />
    </Press>
  );
  // the full-screen box: the whole (landscape) screen
  const fullBox = web
    ? // real fullscreen sizes it; where the browser refuses (embedded previews), it still covers the window
      { position: "fixed", top: 0, left: 0, width: win.width, height: win.height, zIndex: 100, backgroundColor: "#000" }
    : { position: "absolute", zIndex: 100, elevation: 100, backgroundColor: "#000", top: 0, left: 0, right: 0, bottom: 0 };

  return (
    <View style={{ flex: 1, paddingBottom: navRoom }} onLayout={(e) => setRoot({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      <View onLayout={(e) => (headerH.current = e.nativeEvent.layout.height)}>
      <Header
        left={
          // opened over a word page (Player) this returns to it; from the Video tab, to the list
          <BackBtn onPress={back} />
        }
      >
        <IconBtn
          accessibilityLabel={t("Tìm trong phụ đề")}
          accessibilityState={{ selected: searchOpen }}
          onPress={() => {
            setSearchOpen((o) => !o);
            setQuery("");
          }}
        >
          <SearchIcon size={28} on={searchOpen} />
        </IconBtn>
      </Header>
      </View>

      {/* full-width picture; YouTube's own UI is cropped / covered — every control is ours, in the bar below */}
      <View ref={boxRef} style={full ? fullBox : { zIndex: 2 }}>
        {/* film-strip edge above the picture (the picture itself still runs edge to edge) */}
        {!full && (
          <View style={s.strip}>
            <Holes style={{ left: 10, right: 10, top: 6, height: 7 }} />
          </View>
        )}
        <View style={[s.vid, { width: vidW, height: vidH }, full && { marginTop: (stageH - barH - vidH) / 2 }, full && (scriptOn ? { marginLeft: (web ? 0 : insets.left) + (stageW - panelW - vidW) / 2 } : { alignSelf: "center" })]}>
          <Image source={{ uri: video.img }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          <YTPlayer
            key={attempt}
            ref={playerRef}
            videoId={video.id}
            start={startT}
            width={vidW}
            height={vidH}
            onReady={() => {
              setReady(true);
              setVidErr(false); // a slow start that beat the timeout after all
            }}
            onPlaying={(p) => {
              setPlaying(p);
              if (p) setStarted(true);
            }}
            onAd={setAd}
            onBuffering={setBuffering}
            onError={() => setVidErr(true)}
          />
          {!started && !ad && <Image source={{ uri: video.img }} style={[StyleSheet.absoluteFill, { zIndex: 5, elevation: 5 }]} resizeMode="cover" />}
          <Pressable pointerEvents={ad ? "none" : "auto"} onPress={togglePlay} disabled={!ready} accessibilityLabel={playing ? t("Tạm dừng") : t("Phát")} style={[StyleSheet.absoluteFill, s.shield, !playing && !ad && { backgroundColor: "rgba(30,15,21,0.35)" }]}>
            {!ad && !vidErr && (!ready || (buffering && playing)) ? (
              <ActivityIndicator size="large" color={C.cream} accessibilityLabel={t("Đang tải video")} />
            ) : (
              !playing &&
              !ad &&
              !vidErr && (
                <View style={s.bigPlay}>
                  <Play size={26} color={C.cream} fill={C.cream} />
                </View>
              )
            )}
          </Pressable>
          {vidErr && (
            <View accessibilityRole="alert" style={[StyleSheet.absoluteFill, s.vidErr]}>
              <Image source={IMG.mascotPeek} style={{ width: 64, height: 64 / RATIO.mascotPeek }} resizeMode="contain" />
              <T f="dispSB" style={{ fontSize: 17, color: C.cream, textAlign: "center" }}>
                {t("Không tải được video")}
              </T>
              <Press onPress={retryVideo} style={s.retryBtn}>
                <RotateCcw size={16} color={C.cream} />
                <T f="dispSB" style={{ fontSize: 15, color: C.cream }}>
                  {t("Thử lại")}
                </T>
              </Press>
            </View>
          )}
          {full && !ad && line && subIdx !== 3 && (
            <View pointerEvents="box-none" style={s.fullSub}>
              {showEn &&
                (tagsOn && line.tags ? (
                  <View style={s.fullSubBox}>
                    <TaggedWords text={line.en} tags={line.tags} size={18} font="sansSB" color={C.cream} center onPhrase={(e, wi, text, tag, box) => onWord(e, cur, wi, text, tag, box)} onWord={(e, wi, tok) => onWord(e, cur, wi, tok)} activeR={look?.li === cur && look.tag ? look.tag.r : -1} lookWi={look?.li === cur && !look.tag ? look.wi : -1} />
                  </View>
                ) : (
                  <T f="sansSB" style={[s.fullSubText, { fontSize: 18 }]}>
                    {line.en.split(/(\s+)/).map((tok, wi) =>
                      /^\s+$/.test(tok) ? (
                        tok
                      ) : (
                        <T key={wi} f="sansSB" onPress={(e) => onWord(e, cur, wi, tok)} style={[{ fontSize: 18, color: C.cream }, look?.li === cur && look.wi === wi && !look.tag && { backgroundColor: C.apricot, color: C.plum }]}>
                          {tok}
                        </T>
                      ),
                    )}
                  </T>
                ))}
              {showVi && <T style={[s.fullSubText, { fontSize: showEn ? 14 : 18 }]}>{line.vi}</T>}
            </View>
          )}
          {look && !playing && (
            <View style={s.pausedBadge}>
              <Pause size={14} color={C.cream} />
              <T f="sansSB" style={{ fontSize: 12, color: C.cream }}>
                {t("Đã tạm dừng để tra từ")}
              </T>
            </View>
          )}
        </View>
        <View
          style={[s.bar, full && { position: "absolute", left: web ? 0 : insets.left, right: web ? 0 : insets.right, bottom: web ? 0 : insets.bottom, paddingBottom: 6 }]}
          onLayout={(e) => {
            barBottom.current = e.nativeEvent.layout.y + e.nativeEvent.layout.height;
            if (full) setBarH(e.nativeEvent.layout.height);
          }}
        >
          <View style={s.controls}>
            <Press onPress={togglePlay} disabled={!ready} accessibilityLabel={playing ? t("Tạm dừng") : t("Phát")} hitSlop={8} style={{ width: 28, height: 28, alignItems: "center", justifyContent: "center" }}>
              {playing ? <Pause size={20} color={C.cream} fill={C.cream} /> : <Play size={20} color={C.cream} fill={C.cream} />}
            </Press>
            <ClockText clock={clock} style={s.ctrlText} />
            <Scrubber clock={clock} duration={video.duration} disabled={!ready} onSeek={(f) => seek(Math.round(f * video.duration))} />
            <T f="sansM" style={s.ctrlText}>
              {fmtTime(video.duration)}
            </T>
            {full && scriptBtn}
            {gearBtn}
            {fsBtn}
          </View>
          {!full && <Holes style={{ left: 10, right: 10, bottom: 5, height: 7 }} />}
        </View>
        {scriptOn && (
          <View style={{ position: "absolute", top: 0, right: web ? 0 : insets.right }}>
            <ScriptWheel
              lines={video.lines}
              cur={cur}
              showVi={showVi}
              width={panelW}
              height={stageH - barH}
              onSeek={(i) => seek(video.lines[i].t)}
              onClose={() => setScript(false)}
            />
          </View>
        )}
        {full && menuEl}
        {full && lookCard}
      </View>

      {/* transcript area */}
      <View ref={areaRef} onLayout={(e) => (areaH.current = e.nativeEvent.layout.height)} style={{ flex: 1 }}>
        <View style={{ flex: 1, gap: 8, paddingHorizontal: 16, paddingBottom: 14, paddingTop: 12 }}>
          {/* short phones (iPhone SE…): a slimmer title leaves more lines of the script in view */}
          <Animated.View
            pointerEvents="none"
            style={{
              overflow: "hidden",
              opacity: titleShow,
              height: titleShow.interpolate({ inputRange: [0, 1], outputRange: [0, short ? 40 : 54] }),
              marginBottom: titleShow.interpolate({ inputRange: [0, 1], outputRange: [-8, 0] }), // cancels the column gap once folded
            }}
          >
            <Ribbon variant="video" style={{ height: short ? 40 : 54, paddingHorizontal: 26 }}>
              <T f="dispSB" numberOfLines={1} style={{ fontSize: short ? 17 : 22, color: C.cream, textTransform: "uppercase" }}>
                {video.title}
              </T>
            </Ribbon>
          </Animated.View>

          {searchOpen && (
            <View style={s.searchBox}>
              {/* the box only shows while the search is open, so its magnifier is lit */}
              <SearchIcon size={18} on />
              <TextInput
                autoFocus
                value={query}
                onChangeText={setQuery}
                placeholder={t("Tìm trong phụ đề…")}
                placeholderTextColor={C.plumMute}
                accessibilityLabel={t("Tìm trong phụ đề")}
                style={{ flex: 1, minWidth: 0, fontSize: 14, fontFamily: F.sans, color: C.plum, paddingVertical: 0, ...(Platform.OS === "web" ? { outlineStyle: "none" } : null) }}
              />
              {!!query && (
                <CloseBtn size={22} accessibilityLabel={t("Xoá tìm kiếm")} onPress={() => setQuery("")} hitSlop={11} />
              )}
            </View>
          )}

          {hasTags && tagsOn && showEn && (
            <View accessibilityLabel={t("Chú thích màu gạch chân")} style={s.legend}>
              {Object.keys(TAG).map((k) => (
                <View key={k} style={s.legendItem}>
                  <TagLine kind={k} width={16} />
                  <T style={{ fontSize: 12, color: C.plumMute }}>{t(TAG_LABEL[k])}</T>
                </View>
              ))}
            </View>
          )}

          {tapTip && (
            <Pop k="tip" accessibilityRole="alert" style={s.tip}>
              <Image source={IMG.mascotPeek} style={{ width: 48, height: 48 / RATIO.mascotPeek }} resizeMode="contain" />
              <View style={s.tipBubble}>
                <T f="sansSB" style={{ flex: 1, fontSize: 14, lineHeight: 19 }}>
                  {t("Chạm vào từ để xem nghĩa nhé!")}
                </T>
                <CloseBtn size={28} accessibilityLabel={t("Đã hiểu")} onPress={() => markTip("watch-tap")} hitSlop={10} />
              </View>
            </Pop>
          )}

          <ScrollView ref={listRef} keyboardShouldPersistTaps="handled" onContentSizeChange={() => setTimeout(afterJump, 0)} onLayout={(e) => (listH.current = e.nativeEvent.layout.height)} style={{ flex: 1, marginHorizontal: -4 }} contentContainerStyle={{ paddingHorizontal: 4, gap: 2, paddingBottom: barOpen ? 24 : 64 }} accessibilityLabel={t("Phụ đề")}>
            {visible.length === 0 && <T style={{ paddingVertical: 24, textAlign: "center", fontSize: 14, color: C.plumMute }}>{t("Không có câu nào khớp.")}</T>}
            {visible.map(({ l, i }) => (
              <SubLine
                key={l.t}
                l={l}
                i={i}
                on={i === cur}
                subIdx={subIdx}
                tags={tagsOn && l.tags}
                lookWi={look?.li === i && !look.tag ? look.wi : -1}
                lineSaved={i === cur && isSaved(`sentence:${l.en.toLowerCase()}`)}
                activeR={look?.li === i && look.tag ? look.tag.r : -1}
                act={act}
              />
            ))}
          </ScrollView>

          {barOpen && (
            <Animated.View style={[s.toolBar, barRide]}>
              <Ribbon variant="analysis" style={{ height: 44, flex: 1 }} textStyle={{ fontSize: 18 }} onPress={openSheet}>
                {t("Phân tích câu")}
                <ChevronRight size={18} color={C.plum} />
              </Ribbon>
              <Press accessibilityLabel={sentenceSaved ? t("Bỏ lưu câu này") : t("Lưu câu này")} accessibilityState={{ selected: sentenceSaved }} onPress={() => toggleSaved(sentenceItem)} style={s.saveBtn}>
                <SvgXml xml={sentenceSaved ? NAV_ICON.save.on : NAV_ICON.save.off} width={26} height={26} />
              </Press>
              <Press accessibilityLabel={t("Thu gọn thanh công cụ")} onPress={() => setBarOpen(false)} hitSlop={6} style={s.saveBtn}>
                <SvgXml xml={NAV_ICON.arrowDown.on} width={26} height={26} />
              </Press>
            </Animated.View>
          )}
          {!barOpen && (
            <Animated.View style={[s.barFabSpot, barRide]}>
              <Press accessibilityLabel={t("Mở Phân tích câu và Lưu")} onPress={() => setBarOpen(true)} style={s.barFab}>
                <SvgXml xml={NAV_ICON.video.on} width={30} height={30} />
              </Press>
            </Animated.View>
          )}
        </View>

        {/* word lookup card (MH-05); in full screen it lives in the full-screen box instead */}
        {!full && lookCard}

        {/* sentence analysis sheet (MH-06) */}
      </View>

      {/* sentence analysis sheet (MH-06): the video is paused while it is open; the sheet rises to half-way up the picture so the video still shows above it */}
      {sheet && (
        <Animated.View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, bottom: 0, top: sheetGrow.interpolate({ inputRange: [0, 1], outputRange: [headerH.current + 19 + Math.round(vidH / 2), headerH.current] }), zIndex: 20, elevation: 20 }}>
          <AnalysisSheet line={line} areaH={root.h} onClose={closeSheet} mkSaved={mkSaved} sentenceItem={sentenceItem} isSaved={isSaved} toggleSaved={toggleSaved} expanded={sheetBig} onExpand={settleSheet} onResize={resizeSheet} onResizeEnd={resizeSheetEnd} bottomInset={route.name === "Watch" ? insets.bottom : 0} />
        </Animated.View>
      )}

      {/* speed / subtitle picker, dropped under its chip (inside the box when full screen) */}
      {!full && menuEl}
    </View>
  );
}

/** Seek bar: tap or drag anywhere on it. */
function makeClock(t0) {
  let v = t0;
  const subs = new Set();
  return {
    get: () => v,
    set: (x) => {
      if (x === v) return;
      v = x;
      subs.forEach((f) => f());
    },
    sub: (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
  };
}
const useClock = (clock) => useSyncExternalStore(clock.sub, clock.get);

function ClockText({ clock, style }) {
  return (
    <T f="sansM" style={style}>
      {fmtTime(useClock(clock))}
    </T>
  );
}

function Scrubber({ clock, duration, disabled, onSeek }) {
  const pct = Math.min(100, (useClock(clock) / duration) * 100);
  const w = useRef(1);
  const live = useRef({ disabled, onSeek });
  live.current = { disabled, onSeek };
  const pan = useMemo(() => {
    const at = (x) => live.current.onSeek(Math.min(1, Math.max(0, x / w.current)));
    return PanResponder.create({
      onStartShouldSetPanResponder: () => !live.current.disabled,
      onMoveShouldSetPanResponder: () => !live.current.disabled,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => at(e.nativeEvent.locationX),
      onPanResponderMove: (e) => at(e.nativeEvent.locationX),
    });
  }, []);
  return (
    <View {...pan.panHandlers} accessibilityLabel={t("Tua video")} onLayout={(e) => (w.current = e.nativeEvent.layout.width || 1)} style={{ flex: 1, height: 44, marginVertical: -10, justifyContent: "center" }}>
      <View pointerEvents="none" style={{ height: 4, borderRadius: 2, backgroundColor: "#896f73" }}>
        <View style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${pct}%`, borderRadius: 2, backgroundColor: C.cream }} />
        <View style={{ position: "absolute", top: -5, marginLeft: -7, left: `${pct}%`, width: 14, height: 14, borderRadius: 7, backgroundColor: C.cream }} />
      </View>
    </View>
  );
}

/** Placeholder bars (IPA, word class chip, meaning, example) that pulse while a word is being looked up. */
function Skeleton({ label }) {
  const a = useRef(new Animated.Value(0.45)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([Animated.timing(a, { toValue: 1, duration: 550, useNativeDriver: true }), Animated.timing(a, { toValue: 0.45, duration: 550, useNativeDriver: true })]));
    loop.start();
    return () => loop.stop();
  }, [a]);
  const bar = (w, h, mt) => <View style={{ width: w, height: h, marginTop: mt, borderRadius: 6, backgroundColor: C.cream2 }} />;
  return (
    <Animated.View accessibilityLabel={label} accessibilityRole="progressbar" style={{ opacity: a }}>
      {bar("45%", 12, 6)}
      {bar(72, 22, 10)}
      {bar("85%", 18, 10)}
      {bar("70%", 12, 10)}
      {bar("100%", 44, 14)}
    </Animated.View>
  );
}

/** One row of the subtitle list. Memoized: tapping a word or moving to the next line re-renders only the rows involved. */
const SubLine = memo(function SubLine({ l, i, on, subIdx, tags, lookWi, activeR, lineSaved, act }) {
  const showEn = subIdx === 0 || subIdx === 1;
  const showVi = subIdx === 0 || subIdx === 2;
  const font = on ? "sansSB" : "sans";
  const color = on ? C.plum : C.plumMute;
  return (
    <Pressable
      // not "button" on the web: the row holds the bookmark button, and <button> cannot nest
      accessibilityRole={Platform.OS === "web" ? undefined : "button"}
      // a screen reader hears the sentence itself, not just the time it seeks to
      accessibilityLabel={`${showEn || subIdx === 3 ? l.en : ""}${showVi ? ` ${l.vi}` : ""}. ${t("Tua đến {time}", { time: fmtTime(l.t) })}`.trim()}
      onPress={() => act.current.pickLine(l.t, i)}
      onLayout={(e) => (act.current.lineY.current[i] = { y: e.nativeEvent.layout.y, h: e.nativeEvent.layout.height })} style={[s.line, on && { backgroundColor: C.peach2 }]}>
      <View style={{ width: 16, paddingTop: 4 }}>{on && <Play size={14} color={C.terra} fill={C.terra} />}</View>
      <View style={{ flex: 1, minWidth: 0 }}>
        {subIdx === 3 && <T style={{ color: C.plumMute }}>• • •</T>}
        {showEn &&
          (tags ? (
            <TaggedWords text={l.en} tags={tags} size={16} font={font} color={color} onPhrase={(e, wi, text, tag, box) => act.current.onWord(e, i, wi, text, tag, box)} onWord={(e, wi, tok) => act.current.onWord(e, i, wi, tok)} activeR={activeR} lookWi={lookWi} />
          ) : (
            <T f={font} style={{ fontSize: 16, lineHeight: 22, color }}>
              {l.en.split(/(\s+)/).map((tok, wi) =>
                /^\s+$/.test(tok) ? (
                  tok
                ) : (
                  <T key={wi} f={font} onPress={(e) => act.current.onWord(e, i, wi, tok)} style={[{ fontSize: 16, color }, lookWi === wi && { backgroundColor: C.apricot, color: C.plum }]}>
                    {tok}
                  </T>
                ),
              )}
            </T>
          ))}
        {showVi && <T style={{ fontSize: showEn ? 13 : 16, lineHeight: showEn ? 18 : 22, color: on ? C.plum2 : C.plumMute }}>{l.vi}</T>}
      </View>
      <View style={{ alignItems: "center", gap: 6 }}>
        <T accessibilityLabel={t("Tua đến {time}", { time: fmtTime(l.t) })} style={{ paddingTop: 3, fontSize: 12.5, color: C.plumMute }}>
          {fmtTime(l.t)}
        </T>
        {on && (
          <Press accessibilityLabel={lineSaved ? t("Bỏ lưu câu này") : t("Lưu câu này")} accessibilityState={{ selected: lineSaved }} onPress={() => act.current.saveLine(i)} hitSlop={10} style={s.lineSave}>
            <SvgXml xml={lineSaved ? NAV_ICON.save.on : NAV_ICON.save.off} width={18} height={18} />
          </Press>
        )}
      </View>
    </Pressable>
  );
});

// word class stored on a saved phrase, so the notebook can filter it (grammar / vocabulary tags have none)
// what to learn (the underline color); a single word's word class is shown as a chip inside the card instead
const TAG_LABEL = { gram: "Ngữ pháp", vocab: "Từ vựng", phrase: "Cụm từ" };

/** Find each tag's phrase in the sentence, left to right → [{ a, b, kind }] character ranges. */
function tagRanges(text, tags) {
  const low = text.toLowerCase();
  const out = [];
  let from = 0;
  for (const [phrase, kind, vi, note, pos] of tags) {
    const p = phrase.toLowerCase();
    let at = low.indexOf(p, from);
    if (at < 0) at = low.indexOf(p);
    if (at < 0) continue;
    out.push({ a: at, b: at + p.length, kind, vi, note, pos, text: text.slice(at, at + p.length) });
    from = at + p.length;
  }
  return out;
}

/**
 * A subtitle sentence with colored underlines under tagged phrases (TAG colors). Words are laid out as a wrapping row
 * of boxes so each can carry a bottom border; words of one phrase share the space between them, so the line runs
 * unbroken under the whole phrase. A tap on any word of a phrase opens the whole phrase: onPhrase(e, wi of its first
 * word, phrase text, { kind, vi, note, r }); a tap on a word outside every phrase looks that word up: onWord(e, wi,
 * word), like a video without tags. activeR highlights phrase r, lookWi the looked-up plain word.
 */
function TaggedWords({ text, tags, size, font, color, onPhrase, onWord, activeR = -1, lookWi = -1, center }) {
  const ranges = tagRanges(text, tags);
  const refs = useRef({});
  // highlight the phrase the moment a finger lands on it, before the card has rendered
  const [pressedR, setPressedR] = useState(-1);
  useEffect(() => {
    if (activeR >= 0) setPressedR(-1); // the open card's highlight takes over
  }, [activeR]);
  useEffect(() => {
    if (pressedR < 0) return;
    const h = setTimeout(() => setPressedR(-1), 700); // a press that turned into a scroll
    return () => clearTimeout(h);
  }, [pressedR]);
  const words = [];
  let pos = 0;
  text.split(/(\s+)/).forEach((tok, wi) => {
    if (tok && !/^\s+$/.test(tok)) words.push({ tok, wi, r: ranges.findIndex((r) => pos >= r.a && pos < r.b) });
    pos += tok.length;
  });
  const sp = Math.round(size * 0.3);
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: 6, marginBottom: 4, justifyContent: center ? "center" : "flex-start" }}>
      {words.map((w, k) => {
        const joined = w.r >= 0 && words[k + 1]?.r === w.r;
        const rg = w.r >= 0 ? ranges[w.r] : null;
        const kind = rg?.kind;
        const first = rg && words.find((x) => x.r === w.r);
        const last = rg && words.findLast((x) => x.r === w.r);
        // anchor the card on the whole phrase when it sits on one row, else on the tapped word
        const press =
          onPhrase && rg
            ? (e) => {
                e.persist?.();
                const fire = (box) => onPhrase(e, first.wi, rg.text, { kind, vi: rg.vi, note: rg.note, pos: rg.pos, r: w.r }, box);
                const a = refs.current[first.wi];
                const b = refs.current[last.wi];
                const own = refs.current[w.wi];
                if (!a || !b || !own) return fire(null);
                a.measure((_x1, _y1, w1, h1, x1, y1) =>
                  b.measure((_x2, _y2, w2, h2, x2, y2) => {
                    if (Math.abs(y1 - y2) < 2) fire({ x: x1, y: y1, w: x2 + w2 - x1, h: Math.max(h1, h2) });
                    else own.measure((_x, _y, ww, hh, xx, yy) => fire({ x: xx, y: yy, w: ww, h: hh }));
                  }),
                );
              }
            : onWord && w.r < 0
              ? (e) => onWord(e, w.wi, w.tok)
              : undefined;
        const on = w.r >= 0 ? w.r === activeR || (activeR < 0 && w.r === pressedR) : w.wi === lookWi;
        return (
          <View
            key={w.wi}
            ref={(v) => (refs.current[w.wi] = v)}
            collapsable={false}
            style={[{ paddingRight: joined ? sp + 1 : 0, marginRight: joined ? -1 : sp, /* 1px overlap: no hairline seam between words of a phrase */ paddingBottom: 4 }, on && { backgroundColor: C.apricot, borderTopLeftRadius: !rg || first === w ? 4 : 0, borderTopRightRadius: !rg || last === w ? 4 : 0 }]}
          >
            <T f={font} onPressIn={press && w.r >= 0 ? () => setPressedR(w.r) : undefined} onPress={press} suppressHighlighting style={[{ fontSize: size, lineHeight: Math.round(size * 1.18), color }, on && { color: C.plum }]}>
              {w.tok}
            </T>
            {kind && <TagLine kind={kind} />}
          </View>
        );
      })}
    </View>
  );
}

/**
 * One underline kind: its TAG color plus its own pattern, so the kinds differ without relying on color alone —
 * ngữ pháp solid, từ vựng dotted, cụm từ double. Spans the parent's bottom edge, or is `width` wide (legend, card chip).
 */
function TagLine({ kind, width }) {
  const color = TAG[kind];
  const box = [{ height: 4, overflow: "hidden" }, width ? { width } : { position: "absolute", left: 0, right: 0, bottom: 0 }];
  if (kind === "phrase")
    return (
      <View pointerEvents="none" style={[box, { justifyContent: "space-between" }]}>
        <View style={{ height: 1.5, backgroundColor: color }} />
        <View style={{ height: 1.5, backgroundColor: color }} />
      </View>
    );
  if (kind === "vocab")
    return (
      <View pointerEvents="none" style={[box, { flexDirection: "row", alignItems: "flex-end" }]}>
        {Array.from({ length: 48 }, (_, i) => (
          <View key={i} style={{ width: 3, height: 2.5, marginRight: 2, borderRadius: 1, backgroundColor: color }} />
        ))}
      </View>
    );
  return (
    <View pointerEvents="none" style={[box, { justifyContent: "flex-end" }]}>
      <View style={{ height: 2.5, backgroundColor: color }} />
    </View>
  );
}

const s = StyleSheet.create({
  vid: { overflow: "hidden", backgroundColor: "#000" },
  // above the WebView on Android too (elevation), so YouTube never receives a touch
  shield: { alignItems: "center", justifyContent: "center", zIndex: 10, elevation: 10 },
  bar: { backgroundColor: C.plum, paddingBottom: 18 },
  tip: { flexDirection: "row", alignItems: "center", gap: 6 },
  tipBubble: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 16, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.peach2, paddingVertical: 8, paddingLeft: 12, paddingRight: 8 },
  vidErr: { zIndex: 15, elevation: 15, alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: "rgba(30,15,21,0.82)", padding: 16 },
  retryBtn: { height: 40, flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 12, backgroundColor: C.terra, paddingHorizontal: 16 },
  bigPlay: { width: 56, height: 56, borderRadius: 28, borderWidth: 2.5, borderColor: C.cream, backgroundColor: "rgba(30,15,21,0.35)", alignItems: "center", justifyContent: "center" },
  fullSub: { position: "absolute", left: 24, right: 24, bottom: 14, zIndex: 12, elevation: 12, alignItems: "center", gap: 2 },
  fullSubBox: { backgroundColor: "rgba(30,15,21,0.72)", paddingHorizontal: 10, paddingTop: 2, paddingBottom: 4, borderRadius: 4 },
  legend: { flexDirection: "row", flexWrap: "wrap", columnGap: 14, rowGap: 4 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  tagKind: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", paddingHorizontal: 8, height: 24, borderRadius: 7, backgroundColor: C.peach2 },
  fullSubText: { textAlign: "center", color: C.cream, backgroundColor: "rgba(30,15,21,0.72)", paddingHorizontal: 8, borderRadius: 4 },
  pausedBadge: { position: "absolute", left: 8, top: 8, zIndex: 20, height: 26, flexDirection: "row", alignItems: "center", gap: 5, borderRadius: 13, backgroundColor: "rgba(30,15,21,0.8)", paddingHorizontal: 10 },
  controls: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, paddingBottom: 6, paddingTop: 8 },
  ctrlText: { fontSize: 12.5, color: C.cream },
  ctrlBtn: { width: 30, height: 30, borderRadius: 7, alignItems: "center", justifyContent: "center" },
  strip: { height: 19, backgroundColor: C.plum },
  menu: { position: "absolute", zIndex: 31, width: MENU_W, borderRadius: 12, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, padding: 6, ...shadowFloat, elevation: 31 },
  menuHead: { fontSize: 12, letterSpacing: 0.4, color: C.plumMute, paddingHorizontal: 10, paddingTop: 4, paddingBottom: 4 },
  menuSource: { marginTop: 4, borderTopWidth: 1, borderTopColor: C.line, borderRadius: 0 },
  menuBack: { borderBottomWidth: 1, borderBottomColor: C.line, borderRadius: 0, marginBottom: 4 },
  menuItem: { minHeight: 40, flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 8, paddingHorizontal: 10 },
  searchBox: { height: 40, flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 10, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, paddingHorizontal: 12 },
  line: { flexDirection: "row", gap: 8, borderRadius: 10, paddingVertical: 9, paddingLeft: 8, paddingRight: 12 },
  lineSave: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  // a rule on top: subtitles visibly end above the bar instead of running under it
  toolBar: { marginTop: -8, marginHorizontal: -16, paddingHorizontal: 16, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.line, flexDirection: "row", alignItems: "center", gap: 10 },
  barFabSpot: { position: "absolute", right: 16, bottom: 14 },
  barFab: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.plum, alignItems: "center", justifyContent: "center" },
  saveBtn: { height: 44, width: 44, alignItems: "center", justifyContent: "center", borderRadius: 10 },
  popClose: { position: "absolute", top: -12, right: -12, zIndex: 2 },
  pop: { position: "absolute", zIndex: 8, borderRadius: 14, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, padding: 12, ...shadowFloat },
  arrow: { position: "absolute", width: 15, height: 15, transform: [{ rotate: "45deg" }], borderColor: C.plum, backgroundColor: C.paper },
  speakSm: { height: 30, width: 34, alignItems: "center", justifyContent: "center", borderRadius: 7, backgroundColor: C.terra },
  pos: { marginTop: 6, alignSelf: "flex-start", height: 24, justifyContent: "center", borderRadius: 7, backgroundColor: C.peach, paddingHorizontal: 9 },
  saveWord: { marginTop: 8, height: 38, alignItems: "center", justifyContent: "center", borderRadius: 9 },
});
