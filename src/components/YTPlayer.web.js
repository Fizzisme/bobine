import { forwardRef, memo, useEffect, useImperativeHandle, useRef } from "react";
import { View } from "react-native";

/**
 * YouTube player for the web build (Snack "Web" preview): the official YouTube IFrame API, as in bobine-web.
 * Same API as YTPlayer.js (full screen is handled by the screen, around the whole player + controls). Like the native player, YouTube's own UI is hidden: the iframe is
 * CROP px taller on each side than the box (title / logo fall in the clipped letterbox), takes no pointer events,
 * and its caption module is unloaded whenever it loads.
 */
const CROP = 64;
const boxCss = (ad) => (ad ? "position:absolute;left:0;right:0;top:0;bottom:0" : `position:absolute;left:0;right:0;top:-${CROP}px;bottom:-${CROP}px;pointer-events:none`);
function loadYT() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  return new Promise((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      if (window.YT) resolve(window.YT);
    };
    if (!document.getElementById("yt-iframe-api")) {
      const sc = document.createElement("script");
      sc.id = "yt-iframe-api";
      sc.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(sc);
    }
  });
}

const AD_WAIT = 2000;
const LIVE = [0, 1, 2, 3, 5]; // ended, playing, paused, buffering, cued — anything else (-1) may be an ad running

const YTPlayer = forwardRef(function YTPlayer({ videoId, start, width, height, onReady, onPlaying, onAd, onBuffering, onError }, ref) {
  const hostRef = useRef(null);
  const boxRef = useRef(null);
  const playerRef = useRef(null);
  const adTimer = useRef(null);
  const cb = useRef({ onReady, onPlaying, onAd, onBuffering, onError });
  cb.current = { onReady, onPlaying, onAd, onBuffering, onError };
  // during a YouTube ad: lift the crop (its "Skip" button sits at the bottom) and tell the screen to let touches through
  const adMode = (on) => {
    if (boxRef.current) boxRef.current.style.cssText = boxCss(on);
    cb.current.onAd?.(on);
  };

  useImperativeHandle(ref, () => ({
    play: () => {
      playerRef.current?.playVideo();
      clearTimeout(adTimer.current);
      adTimer.current = setTimeout(() => {
        const st = playerRef.current?.getPlayerState?.();
        if (st !== 1) adMode(true);
      }, AD_WAIT);
    },
    pause: () => {
      clearTimeout(adTimer.current);
      playerRef.current?.pauseVideo();
    },
    seekTo: (t) => playerRef.current?.seekTo(t, true),
    setRate: (r) => playerRef.current?.setPlaybackRate(r),
    getCurrentTime: () => Promise.resolve(LIVE.includes(playerRef.current?.getPlayerState?.()) ? playerRef.current.getCurrentTime() : NaN),
  }));

  useEffect(() => {
    let dead = false;
    let player;
    const host = hostRef.current; // react-native-web: a View ref is the DOM element
    loadYT().then((YT) => {
      if (dead || !host) return;
      const box = document.createElement("div");
      box.style.cssText = boxCss(false);
      boxRef.current = box;
      const el = document.createElement("div");
      box.appendChild(el);
      host.appendChild(box);
      const noCaptions = () => {
        try {
          player.unloadModule("captions");
          player.unloadModule("cc");
        } catch {
          /* module not loaded */
        }
      };
      player = new YT.Player(el, {
        videoId,
        width: "100%",
        height: "100%",
        playerVars: { controls: 0, cc_load_policy: 0, rel: 0, modestbranding: 1, playsinline: 1, disablekb: 1, fs: 0, iv_load_policy: 3, start: Math.floor(start) },
        events: {
          onReady: () => {
            if (dead) return;
            playerRef.current = player;
            noCaptions();
            cb.current.onReady?.();
          },
          onApiChange: noCaptions,
          onError: () => cb.current.onError?.(),
          onStateChange: (e) => {
            cb.current.onBuffering?.(e.data === 3);
            if (e.data === 1) {
              clearTimeout(adTimer.current);
              adMode(false);
              noCaptions();
              cb.current.onPlaying(true);
            }
            else if (e.data === 2 || e.data === 0 || e.data === 5) cb.current.onPlaying(false);
          },
        },
      });
    });
    return () => {
      dead = true;
      clearTimeout(adTimer.current);
      playerRef.current = null;
      try {
        player?.destroy();
      } catch {
        /* already gone */
      }
      if (host) host.innerHTML = "";
    };
  }, [videoId, start]);

  return <View ref={hostRef} style={{ width, height, overflow: "hidden" }} />;
});

// The screen re-renders on every tap and every clock tick; the player only needs to when its size or video changes.
// (Its callbacks only call state setters, so keeping the first ones is safe.)
export default memo(YTPlayer, (a, b) => a.videoId === b.videoId && a.start === b.start && a.width === b.width && a.height === b.height);
