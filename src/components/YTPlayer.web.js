import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { View } from "react-native";

/**
 * YouTube player for the web build (Snack "Web" preview): the official YouTube IFrame API, as in bobine-web.
 * Same API as YTPlayer.js, plus fullscreen().
 */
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

const YTPlayer = forwardRef(function YTPlayer({ videoId, start, width, height, onReady, onPlaying }, ref) {
  const hostRef = useRef(null);
  const playerRef = useRef(null);
  const cb = useRef({ onReady, onPlaying });
  cb.current = { onReady, onPlaying };

  useImperativeHandle(ref, () => ({
    play: () => playerRef.current?.playVideo(),
    pause: () => playerRef.current?.pauseVideo(),
    seekTo: (t) => playerRef.current?.seekTo(t, true),
    setRate: (r) => playerRef.current?.setPlaybackRate(r),
    getCurrentTime: () => Promise.resolve(playerRef.current?.getCurrentTime?.() ?? NaN),
    fullscreen: () => hostRef.current?.requestFullscreen?.().catch(() => {}),
  }));

  useEffect(() => {
    let dead = false;
    let player;
    const host = hostRef.current; // react-native-web: a View ref is the DOM element
    loadYT().then((YT) => {
      if (dead || !host) return;
      const el = document.createElement("div");
      host.appendChild(el);
      player = new YT.Player(el, {
        videoId,
        width: "100%",
        height: "100%",
        playerVars: { controls: 0, rel: 0, modestbranding: 1, playsinline: 1, disablekb: 1, fs: 0, iv_load_policy: 3, start: Math.floor(start) },
        events: {
          onReady: () => {
            if (dead) return;
            playerRef.current = player;
            cb.current.onReady?.();
          },
          onStateChange: (e) => {
            if (e.data === 1) cb.current.onPlaying(true);
            else if (e.data === 2 || e.data === 0 || e.data === 5) cb.current.onPlaying(false);
          },
        },
      });
    });
    return () => {
      dead = true;
      playerRef.current = null;
      try {
        player?.destroy();
      } catch {
        /* already gone */
      }
      if (host) host.innerHTML = "";
    };
  }, [videoId, start]);

  return <View ref={hostRef} style={{ width, height }} />;
});

export default YTPlayer;
