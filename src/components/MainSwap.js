import { useEffect, useRef } from "react";
import { Animated, Easing, Image, StyleSheet, View } from "react-native";
import { Star } from "lucide-react-native";
import { C } from "../theme";

const STAR = 620; // star flight (ms), starts on the tap
const SHRINK = 640; // old main shrinking into its row (ms)
const LAG = 80;
const TRAIL = [45, 90, 140, 190, 240]; // trailing sparkles, each this many ms behind the star
const TRAIL_C = [C.gold, C.apricot, C.gold, C.peach, C.gold];
const LIFT = 6; // specks thrown off the ★ button at take-off
const RAYS = 12;
const BURST = 10;
const BURST_C = [C.gold, C.apricot, C.terra];

const mid = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
const T = (v, duration, opts = {}) => Animated.timing(v, { toValue: 1, easing: Easing.out(Easing.cubic), useNativeDriver: true, duration, ...opts });

/**
 * The "make this the main video" swap, drawn over the word page (rects are in the layer's own coordinates; the layer
 * scrolls with the page, so the page may scroll while this plays). Starts the moment ★ is tapped:
 * - take-off: specks pop off the ★ button; a gold ★ with a plum outline and a soft gold halo arcs up to the main video,
 *   spinning and growing, with a trail of small sparkles;
 * - landing: two shock rings, 12 light rays and a spray of small stars, a gold flash over the video, its frame lit;
 *   the page pops the video and its chip (onStarLand);
 * - meanwhile a snapshot of the old main video shrinks down into the row it now sits in (onDone when it lands).
 * Touches pass through; the page swaps the data before mounting this, so the new video is already under the snapshot.
 */
export default function MainSwap({ from, to, land, thumb, onStarLand, onDone }) {
  const lift = useRef(new Animated.Value(0)).current;
  const fly = useRef(new Animated.Value(0)).current;
  const trail = useRef(TRAIL.map(() => new Animated.Value(0))).current;
  const burst = useRef(new Animated.Value(0)).current;
  const ring2 = useRef(new Animated.Value(0)).current;
  const shrink = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const path = (v, delay = 0) => T(v, STAR, { delay, easing: Easing.inOut(Easing.cubic) });
    Animated.parallel([
      T(lift, 380),
      Animated.sequence([path(fly), Animated.parallel([T(burst, 650), T(ring2, 650, { delay: 90 })])]),
      ...trail.map((v, i) => path(v, TRAIL[i])),
      Animated.sequence([T(shrink, SHRINK, { delay: LAG, easing: Easing.inOut(Easing.cubic) }), Animated.timing(fade, { toValue: 0, duration: 200, useNativeDriver: true })]),
    ]).start(() => onDone?.());
    const id = setTimeout(() => onStarLand?.(), STAR);
    return () => clearTimeout(id);
  }, []);

  const a = mid(from);
  const b = mid(to);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  // the star swings out sideways before it climbs, so the path curves
  const along = (v, size, extra = []) => ({
    position: "absolute",
    left: a.x - size / 2,
    top: a.y - size / 2,
    width: size,
    height: size,
    alignItems: "center",
    justifyContent: "center",
    transform: [
      { translateX: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, dx * 0.25 - 48, dx] }) },
      { translateY: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, dy * 0.35, dy] }) },
      ...extra,
    ],
  });
  const at = (p, size) => ({ position: "absolute", left: p.x - size / 2, top: p.y - size / 2, width: size, height: size, alignItems: "center", justifyContent: "center" });
  const gone = burst.interpolate({ inputRange: [0, 0.01, 1], outputRange: [1, 0, 0] }); // the flying star vanishes on landing

  // old main: from the main video's frame down to the row's thumbnail
  const g = mid(land);
  const ghost = {
    position: "absolute",
    left: to.x,
    top: to.y,
    width: to.w,
    height: to.h,
    opacity: fade,
    transform: [
      { translateX: shrink.interpolate({ inputRange: [0, 1], outputRange: [0, g.x - b.x] }) },
      { translateY: shrink.interpolate({ inputRange: [0, 1], outputRange: [0, g.y - b.y] }) },
      { rotate: shrink.interpolate({ inputRange: [0, 0.5, 1], outputRange: ["0deg", "-6deg", "0deg"] }) },
      { scale: shrink.interpolate({ inputRange: [0, 1], outputRange: [1, land.w / to.w] }) },
    ],
  };

  const ring = (v, color, width, max) => (
    <Animated.View
      style={[
        at(b, max),
        { borderRadius: max / 2, borderWidth: width, borderColor: color },
        { opacity: v.interpolate({ inputRange: [0, 0.05, 1], outputRange: [0, 1, 0] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.1, 1] }) }] },
      ]}
    />
  );

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View style={[s.ghost, ghost]}>
        <Image source={typeof thumb === "string" ? { uri: thumb } : thumb} style={StyleSheet.absoluteFill} resizeMode="cover" />
      </Animated.View>

      {/* landing: gold flash over the video + its frame lit */}
      <Animated.View style={[{ position: "absolute", left: to.x, top: to.y, width: to.w, height: to.h, borderRadius: 8, backgroundColor: C.gold }, { opacity: burst.interpolate({ inputRange: [0, 0.04, 0.5], outputRange: [0, 0.5, 0], extrapolate: "clamp" }) }]} />
      <Animated.View
        style={[
          s.frame,
          { left: to.x - 5, top: to.y - 5, width: to.w + 10, height: to.h + 10 },
          { opacity: burst.interpolate({ inputRange: [0, 0.05, 1], outputRange: [0, 1, 0] }), transform: [{ scale: burst.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] }) }] },
        ]}
      />
      {ring(burst, C.gold, 5, 300)}
      {ring(ring2, C.terra, 3, 220)}
      {Array.from({ length: RAYS }, (_, i) => {
        const ang = (i / RAYS) * 360;
        return (
          <Animated.View key={`r${i}`} style={[at(b, 0), { transform: [{ rotate: `${ang}deg` }] }]}>
            <Animated.View
              style={[
                s.ray,
                i % 2 ? { height: 16, backgroundColor: C.apricot } : null,
                {
                  opacity: burst.interpolate({ inputRange: [0, 0.03, 0.6, 1], outputRange: [0, 1, 0.6, 0] }),
                  transform: [{ translateY: burst.interpolate({ inputRange: [0, 1], outputRange: [-20, i % 2 ? -110 : -140] }) }, { scaleY: burst.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.4, 1.4, 0.3] }) }],
                },
              ]}
            />
          </Animated.View>
        );
      })}
      {Array.from({ length: BURST }, (_, i) => {
        const ang = (i / BURST) * Math.PI * 2 + 0.3;
        const r = 80 + (i % 3) * 28;
        const c = BURST_C[i % 3];
        return (
          <Animated.View
            key={`b${i}`}
            style={[
              at(b, 16),
              {
                opacity: burst.interpolate({ inputRange: [0, 0.02, 0.7, 1], outputRange: [0, 1, 0.9, 0] }),
                transform: [
                  { translateX: burst.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(ang) * r] }) },
                  { translateY: burst.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(ang) * r] }) },
                  { rotate: burst.interpolate({ inputRange: [0, 1], outputRange: ["0deg", `${i % 2 ? 200 : -200}deg`] }) },
                  { scale: burst.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.4, 1.3, 0.5] }) },
                ],
              },
            ]}
          >
            <Star size={16} color={c} fill={c} />
          </Animated.View>
        );
      })}

      {/* take-off specks around the ★ button */}
      {Array.from({ length: LIFT }, (_, i) => {
        const ang = (i / LIFT) * Math.PI * 2;
        return (
          <Animated.View
            key={`l${i}`}
            style={[
              at(a, 7),
              { borderRadius: 4, backgroundColor: i % 2 ? C.apricot : C.gold },
              {
                opacity: lift.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 1, 0] }),
                transform: [{ translateX: lift.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(ang) * 34] }) }, { translateY: lift.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(ang) * 34] }) }],
              },
            ]}
          />
        );
      })}

      {trail.map((v, i) => {
        const size = 20 - i * 2.5;
        return (
          <Animated.View key={`t${i}`} style={[along(v, size, [{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "-360deg"] }) }]), { opacity: v.interpolate({ inputRange: [0, 0.08, 0.9, 1], outputRange: [0, 0.9 - i * 0.12, 0.6 - i * 0.08, 0] }) }]}>
            <Star size={size} color={TRAIL_C[i]} fill={TRAIL_C[i]} />
          </Animated.View>
        );
      })}
      {/* the star: soft gold halo + gold ★ outlined in plum */}
      <Animated.View style={[along(fly, 34, [{ scale: fly.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 2.6, 1.9] }) }]), { opacity: gone }]}>
        <View style={s.halo} />
        <Animated.View style={{ transform: [{ rotate: fly.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "720deg"] }) }] }}>
          <Star size={30} color={C.plum} fill={C.gold} strokeWidth={1.6} />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  ghost: { borderRadius: 6, borderWidth: 2, borderColor: C.plum, overflow: "hidden", backgroundColor: C.plum },
  frame: { position: "absolute", borderRadius: 12, borderWidth: 4, borderColor: C.gold },
  ray: { position: "absolute", left: -2, top: -12, width: 4, height: 24, borderRadius: 2, backgroundColor: C.gold },
  halo: { position: "absolute", width: 34, height: 34, borderRadius: 17, backgroundColor: C.gold, opacity: 0.35 },
});
