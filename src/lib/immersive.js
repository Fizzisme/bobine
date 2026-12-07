/**
 * App-wide "immersive" flag for the phone's full-screen video: while on, the bottom tab bar, the status bar and the
 * top safe-area padding are hidden so the landscape player can cover the whole screen. On web it hides the tab bar
 * under the player when the browser refuses real fullscreen (embedded previews).
 */
import { useSyncExternalStore } from "react";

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
