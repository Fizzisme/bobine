import { useCallback } from "react";
import { useNavigation } from "@react-navigation/native";

/**
 * Maps the web app's paths to React Navigation routes, so screens can keep calling go("/watch/<id>?t=12").
 *
 * Root stack : Auth · Start · Tabs · WordDetail · Player · Result · Settings · Notifications · History · Guide
 * Tabs       : HomeTab · VideoTab (Explore, Watch) · NotebookTab · FlashTab (Flashcards, Review) · ProfileTab
 */
export function resolve(href) {
  const [path, qs = ""] = href.split("?");
  const q = {};
  qs.split("&").filter(Boolean).forEach((kv) => {
    const [k, v = ""] = kv.split("=");
    q[k] = decodeURIComponent(v);
  });
  const tab = (screen, params) => ({ name: "Tabs", params: { screen, params } });
  const inTab = (tabName, screen, params) => tab(tabName, { screen, params });

  let m;
  if (path === "/home") return tab("HomeTab");
  if (path === "/explore") return inTab("VideoTab", "Explore", { topic: q.topic });
  if ((m = path.match(/^\/watch\/(.+)$/))) return inTab("VideoTab", "Watch", { id: m[1], t: q.t !== undefined ? Number(q.t) : undefined, k: Date.now() });
  if (path === "/flashcards") return inTab("FlashTab", "Flashcards");
  if (path === "/flashcards/review") return inTab("FlashTab", "Review", { k: Date.now() });
  if (path === "/notebook") return tab("NotebookTab");
  if ((m = path.match(/^\/notebook\/(.+)$/))) return { name: "WordDetail", params: { id: decodeURIComponent(m[1]) } };
  if (path === "/flashcards/result") return { name: "Result" };
  if (path === "/profile") return tab("ProfileTab");
  if (path === "/settings") return { name: "Settings" };
  if (path === "/notifications") return { name: "Notifications" };
  if (path === "/history") return { name: "History" };
  if (path === "/guide") return { name: "Guide", params: { s: q.s } }; // ?s=<section>: open at that tab's part
  // /start?only=level: just the level step (Cá nhân → Đổi trình độ), then back to where it was opened from
  if (path === "/start") return { name: "Start", params: { only: q.only } };
  if (path === "/welcome" || path === "/login" || path === "/register") return { name: "Auth", params: { mode: path.slice(1) } };
  return tab("HomeTab");
}

/**
 * go(href) navigates; go(href, { reset: true }) replaces the whole history (like router.replace after login / logout).
 * go("/watch/…", { over: true }) opens the video on top of the current page (root "Player" route), so Back returns to it.
 */
export function useGo() {
  const navigation = useNavigation();
  return useCallback(
    (href, opts = {}) => {
      const r = resolve(href);
      if (opts.reset) navigation.reset({ index: 0, routes: [r] });
      else if (opts.over && r.params?.params?.screen === "Watch") navigation.push("Player", r.params.params.params);
      else navigation.navigate(r.name, r.params);
    },
    [navigation],
  );
}

/** router.back(): falls back to Trang chủ when there is nothing to go back to. */
export function useBack() {
  const navigation = useNavigation();
  return useCallback(() => {
    if (navigation.canGoBack()) navigation.goBack();
    else navigation.navigate("Tabs", { screen: "HomeTab" });
  }, [navigation]);
}
