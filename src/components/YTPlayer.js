import { forwardRef, memo, useEffect, useImperativeHandle, useRef, useState } from "react";
import { View } from "react-native";
import YoutubePlayer from "react-native-youtube-iframe";

/**
 * YouTube player for iOS / Android (react-native-youtube-iframe, WebView).
 * The web build uses YTPlayer.web.js (official IFrame API) with the same API:
 * ref: play() · pause() · seekTo(sec) · setRate(r) · getCurrentTime(): Promise<number>
 * props: videoId, start, width, height, onReady(), onPlaying(boolean), onBuffering(boolean), onError()
 *
 * Bobine draws all controls itself, so YouTube's own UI is kept out of the way:
 * - the WebView is CROP px taller than the box and shifted up; the video stays width-fitted and centred, so
 *   YouTube's title bar (top) and logo / "more videos" (bottom) land in the clipped letterbox
 * - YouTube's caption module is unloaded whenever it loads (our subtitles are under the video)
 * - touches never reach the WebView: the screen lays a Pressable over it
 * Exception — YouTube ads: when play was asked for but the video doesn't report "playing" (an ad runs first, the
 * player stays "unstarted"), onAd(true) fires, the crop is lifted so the ad's "Skip" button shows, and the screen
 * lets touches through. Clock readings are ignored meanwhile (they are the ad's).
 */
const AD_WAIT = 2000;
export const CROP = 64;

// runs inside the player page: fill the WebView (not a 16:9 box of its width) and keep YouTube captions off
const INJECT = `
(function () {
  var st = document.createElement('style');
  st.textContent = '.container{height:100vh!important;padding-bottom:0!important}body{background:#000}';
  document.head.appendChild(st);
  // The library posts {"eventName":"playVideo"} JSON, but its hosted player page only understands bare strings, and
  // Android delivers WebView messages on document (not window) — so play/pause never arrived. Handle them here.
  function onMsg(ev) {
    var m;
    try { m = JSON.parse(ev.data); } catch (e) { return; }
    if (!m || !window.player) return;
    if (m.eventName === 'playVideo') player.playVideo();
    else if (m.eventName === 'pauseVideo') player.pauseVideo();
    else if (m.eventName === 'muteVideo') player.mute();
    else if (m.eventName === 'unMuteVideo') player.unMute();
    else if (m.eventName === 'setPlaybackRate' && m.meta) player.setPlaybackRate(m.meta.playbackRate);
  }
  window.addEventListener('message', onMsg);
  document.addEventListener('message', onMsg);
  function noCaptions() {
    try { player.unloadModule('captions'); player.unloadModule('cc'); } catch (e) {}
  }
  var wait = setInterval(function () {
    if (!window.player || !player.addEventListener || !player.getPlayerState) return;
    clearInterval(wait);
    player.addEventListener('onApiChange', noCaptions);
    player.addEventListener('onStateChange', function (e) { if (e.data === 1) { noCaptions(); setTimeout(noCaptions, 600); } });
    noCaptions();
  }, 300);
})();
true;
`;

const YTPlayer = forwardRef(function YTPlayer({ videoId, start, width, height, onReady, onPlaying, onAd, onBuffering, onError }, ref) {
  const inner = useRef(null);
  const state = useRef("unstarted");
  const adTimer = useRef(null);
  const [ad, setAd] = useState(false);
  const adRef = useRef(false);
  const adMode = (on) => {
    adRef.current = on;
    setAd(on);
    onAd?.(on);
  };
  useEffect(() => () => clearTimeout(adTimer.current), []);
  // The library answers getCurrentTime() by adding a one-shot listener per call; polling every 200ms while the
  // WebView is slow (loading, backgrounded) piles them up (MaxListenersExceededWarning). Keep at most one request
  // to the library in flight, and let callers stop waiting after 1s (the request stays shared until it answers).
  const inFlight = useRef(null);
  const currentTime = () => {
    // during an ad the player reports the ad's clock (sometimes as "buffering"): not the video's time
    if (adRef.current || !inner.current?.getCurrentTime || !["playing", "paused", "buffering", "ended", "video cued"].includes(state.current)) return Promise.resolve(NaN);
    if (!inFlight.current)
      inFlight.current = inner.current.getCurrentTime().finally(() => {
        inFlight.current = null;
      });
    return Promise.race([inFlight.current, new Promise((resolve) => setTimeout(() => resolve(NaN), 1000))]);
  };
  // `play` is a prop the library only acts on when it changes, so it must always mirror the real player state
  // (else pause() after YouTube started on its own is a no-op and the video keeps running)
  const [play, setPlay] = useState(false);
  const playWanted = useRef(false);
  useEffect(() => {
    playWanted.current = play;
  }, [play]);
  const [rate, setRate] = useState(1);

  useImperativeHandle(ref, () => ({
    play: () => {
      setPlay(true);
      clearTimeout(adTimer.current);
      adTimer.current = setTimeout(() => state.current !== "playing" && adMode(true), AD_WAIT);
    },
    pause: () => {
      clearTimeout(adTimer.current);
      setPlay(false);
    },
    seekTo: (t) => inner.current?.seekTo(t, true),
    setRate: (r) => setRate(r),
    getCurrentTime: currentTime,
  }));

  return (
    <View style={{ width, height, overflow: "hidden" }}>
      <View style={{ marginTop: ad ? 0 : -CROP }}>
        <YoutubePlayer
          ref={inner}
          width={width}
          height={ad ? height : height + CROP * 2}
          videoId={videoId}
          play={play}
          playbackRate={rate}
          initialPlayerParams={{ controls: false, start: Math.floor(start), rel: false, modestbranding: true, iv_load_policy: 3, preventFullScreen: true, showClosedCaptions: false }}
          onReady={onReady}
          onError={() => onError?.()}
          onChangeState={(e) => {
            state.current = e;
            onBuffering?.(e === "buffering");
            if (e === "unstarted" && playWanted.current) adMode(true); // a (mid-roll) ad took over
            if (e === "playing") {
              clearTimeout(adTimer.current);
              adMode(false);
              setPlay(true);
              onPlaying(true);
            } else if (e === "paused" || e === "ended") {
              setPlay(false);
              onPlaying(false);
            }
          }}
          // No forceAndroidAutoplay: its fake desktop user agent fails YouTube's stream protection (the WebView is not
          // the Mac Chrome it claims to be), so YouTube stopped serving the video after ~60s ("ump.spsrejectfailure":
          // black picture, play ignored). Playing without a tap works anyway (mediaPlaybackRequiresUserAction: false).
          webViewProps={{ allowsInlineMediaPlayback: true, mediaPlaybackRequiresUserAction: false, injectedJavaScript: INJECT, scrollEnabled: false }}
        />
      </View>
    </View>
  );
});

// The screen re-renders on every tap and every clock tick; the player only needs to when its size or video changes.
// (Its callbacks only call state setters, so keeping the first ones is safe.)
export default memo(YTPlayer, (a, b) => a.videoId === b.videoId && a.start === b.start && a.width === b.width && a.height === b.height);
