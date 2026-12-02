import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import YoutubePlayer from "react-native-youtube-iframe";

/**
 * YouTube player for iOS / Android (react-native-youtube-iframe, WebView).
 * The web build uses YTPlayer.web.js (official IFrame API) with the same API:
 * ref: play() · pause() · seekTo(sec) · setRate(r) · getCurrentTime(): Promise<number>
 * props: videoId, start, width, height, onReady(), onPlaying(boolean)
 */
const YTPlayer = forwardRef(function YTPlayer({ videoId, start, width, height, onReady, onPlaying }, ref) {
  const inner = useRef(null);
  const [play, setPlay] = useState(false);
  const [rate, setRate] = useState(1);

  useImperativeHandle(ref, () => ({
    play: () => setPlay(true),
    pause: () => setPlay(false),
    seekTo: (t) => inner.current?.seekTo(t, true),
    setRate: (r) => setRate(r),
    getCurrentTime: () => inner.current?.getCurrentTime?.() ?? Promise.resolve(NaN),
  }));

  return (
    <YoutubePlayer
      ref={inner}
      width={width}
      height={height}
      videoId={videoId}
      play={play}
      playbackRate={rate}
      initialPlayerParams={{ controls: false, start: Math.floor(start), rel: false, modestbranding: true, iv_load_policy: 3, preventFullScreen: true }}
      onReady={onReady}
      onChangeState={(e) => {
        if (e === "playing") onPlaying(true);
        else if (e === "paused" || e === "ended") {
          setPlay(false);
          onPlaying(false);
        }
      }}
      webViewProps={{ allowsInlineMediaPlayback: true, mediaPlaybackRequiresUserAction: false }}
    />
  );
});

export default YTPlayer;
