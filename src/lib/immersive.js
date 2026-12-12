/**
 * App-wide "immersive" flag for the phone's full-screen video: while on, the bottom tab bar, the status bar and the
 * top safe-area padding are hidden so the landscape player can cover the whole screen. On web it hides the tab bar
 * under the player when the browser refuses real fullscreen (embedded previews).
 */
import { useSyncExternalStore } from "react";
import { Animated } from "react-native";

let on = false;
const subs = new Set();

export function setImmersive(v) {
  if (on === v) return;
  on = v;
  subs.forEach((f) => f());
}

export function useImmersive() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => on,
    () => on,
  );
}

/* Hides only the bottom tab bar (the analysis sheet uses its room); status bar and top padding stay. */
let navOff = false;
const navSubs = new Set();

export function setNavHidden(v) {
  if (navOff === v) return;
  navOff = v;
  navSubs.forEach((f) => f());
}

export function useNavHidden() {
  return useSyncExternalStore(
    (f) => {
      navSubs.add(f);
      return () => navSubs.delete(f);
    },
    () => navOff,
    () => navOff,
  );
}

/* The bar's slide, shared so that whatever sits right above it moves in the same frames. */
export const NAV_BAR_H = 70; // without the home-indicator inset
export const navGone = new Animated.Value(0); // 0 = shown, 1 = slid away
let collapsed = false; // the screen has taken the bar's room
const collapsedSubs = new Set();

export function setNavCollapsed(v) {
  if (collapsed === v) return;
  collapsed = v;
  collapsedSubs.forEach((f) => f());
}

export function useNavCollapsed() {
  return useSyncExternalStore(
    (f) => {
      collapsedSubs.add(f);
      return () => collapsedSubs.delete(f);
    },
    () => collapsed,
    () => collapsed,
  );
}
