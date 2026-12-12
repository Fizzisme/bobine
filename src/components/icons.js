/** Hand-drawn form / goal / topic icons from the Bobine design (ported from bobine-web components/icons.tsx). */
import Svg, { Circle, Ellipse, G, Path, Rect, SvgXml } from "react-native-svg";

const base = { fill: "#390c21", stroke: "#390c21", strokeWidth: 2, strokeLinejoin: "round", strokeLinecap: "round" };
const goal = { fill: "#ff990e", stroke: "#390c21", strokeWidth: 3.4, strokeLinecap: "round", strokeLinejoin: "round" };

export const UserIcon = ({ size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 32 32">
    <G {...base}>
      <Path d="M4.5 29.5Q5 25 8 23H24Q27 25 27.5 29.5Z" fill="#ffebd3" />
      <Path d="M6.5 9H25.5V22Q25.5 26 16 26T6.5 22Z" fill="#ff990e" />
      <Ellipse cx="16" cy="9" rx="9.5" ry="2.6" fill="#ff990e" />
      <Path d="M11 4.6Q16 2 21 4.6V8.5Q16 10.4 11 8.5Z" fill="#ffebd3" />
      <Ellipse cx="16" cy="4.4" rx="5" ry="1.7" fill="#ffebd3" strokeWidth={1.2} />
      <Path d="M7 13l2.8.8M7 16l2.8.8" fill="none" strokeWidth={1.25} />
      <G stroke="none">
        <Ellipse cx="15" cy="16.5" rx="2.3" ry="2.9" fill="#fff1dd" />
        <Ellipse cx="20.7" cy="16.5" rx="2.3" ry="2.9" fill="#fff1dd" />
        <Ellipse cx="15.2" cy="16.5" rx="1.5" ry="2.1" fill="#390c21" />
        <Ellipse cx="20.9" cy="16.5" rx="1.5" ry="2.1" fill="#390c21" />
        <Circle cx="15.6" cy="15.8" r=".5" fill="#fff1dd" />
        <Circle cx="21.3" cy="15.8" r=".5" fill="#fff1dd" />
      </G>
      <Path d="M16 21q2.2 1.2 4.6-.3-1.8 3.1-4.6.3Z" strokeWidth={0.6} />
    </G>
  </Svg>
);

export const MailIcon = ({ size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 32 32">
    <G {...base}>
      <Rect x="2.6" y="6.4" width="26.8" height="19.2" rx="3" fill="#ff990e" />
      <Path d="M2.7 9.7Q2.7 6.4 6 6.4H26Q29.3 6.4 29.3 9.7L17.8 18.6Q16 20 14.2 18.6Z" fill="#ffebd3" />
    </G>
  </Svg>
);

export const LockIcon = ({ size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 32 32">
    <G {...base}>
      <Path d="M9 14V9a7 7 0 0 1 14 0v5" fill="none" />
      <Rect x="4.5" y="12.6" width="23" height="17" rx="3.6" fill="#ff990e" />
      <Path d="M14.8 21.7a2.5 2.5 0 1 1 2.4 0l.7 4h-3.8Z" stroke="none" fill="#390c21" />
    </G>
  </Svg>
);

/** `off` draws a slash across the eye (the "hide password" state). */
export const EyeIcon = ({ size = 20, off }) => (
  <Svg width={size} height={size} viewBox="0 0 32 32">
    <G {...base}>
      <Path d="M1.9 16Q7.9 6.9 16 6.9T30.1 16Q24.1 25.1 16 25.1T1.9 16Z" fill="#fff1dd" />
      <Circle cx="16" cy="16" r="6.1" fill="#ff990e" stroke="none" />
      <Circle cx="16" cy="16" r="3" stroke="none" fill="#390c21" />
      {off && <Path d="M5 28L27 4" fill="none" strokeWidth={2.6} />}
    </G>
  </Svg>
);

export const GoogleIcon = ({ size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    <Path fill="#4285F4" d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z" />
    <Path fill="#34A853" d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.31-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z" />
    <Path fill="#FBBC05" d="M11.69 28.18C11.25 26.86 11 25.45 11 24s.25-2.86.69-4.18v-5.7H4.34A21.99 21.99 0 0 0 2 24c0 3.55.85 6.91 2.34 9.88l7.35-5.7z" />
    <Path fill="#EA4335" d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.35 5.7c1.73-5.2 6.58-9.07 12.31-9.07z" />
  </Svg>
);

export const FacebookIcon = ({ size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path fill="#1877F2" d="M13.5 21v-8h2.7l.4-3.2h-3.1V7.8c0-.9.3-1.5 1.6-1.5h1.7V3.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2v2.3H7.5V13h2.8v8h3.2z" />
  </Svg>
);

export const GoalWorkIcon = ({ size = 28 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <G {...goal}>
      <Path fill="#ffebd3" d="M19 17v-3q0-9 9-9h8q9 0 9 9v3h-7v-3q0-2-2-2h-8q-2 0-2 2v3z" />
      <Rect x="4" y="17" width="56" height="42" rx="8" />
      <Path fill="none" d="M5 34q8 6 27 6t27-6" />
      <Rect x="26" y="33" width="12" height="12" rx="3" fill="#ffebd3" />
    </G>
  </Svg>
);

export const GoalTravelIcon = ({ size = 28 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <G {...goal}>
      <Path d="M34 23 17 11q-3-3 2-4 4-1 8 1l18 7z" />
      <Path fill="#ffebd3" d="m19 30 27-16q9-6 14 0 6 8-4 14L25 44l-13 5q-3 1-2-3l2-7-8-7q-3-3 2-4 3-1 6 0z" />
      <Path d="m30 37 12-5q3-1 2 2L33 53q-4 6-8 5-2 0-1-4z" />
      <G fill="#390c21" stroke="none">
        <Circle cx="33" cy="30" r="2.5" />
        <Circle cx="41" cy="25.5" r="2.5" />
        <Circle cx="49" cy="21" r="2.5" />
      </G>
    </G>
  </Svg>
);

export const GoalStudyIcon = ({ size = 28 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <G {...goal}>
      <Path d="M12 29v16c0 12 38 12 38 0V29Z" />
      <Path fill="#ffebd3" d="M3 26q-1-2 2-3L29 11q3-1 6 0l24 12q3 2 0 4L34 39q-3 1-5 0L5 29q-2-1-2-3z" />
      <Path fill="none" d="m42 25 14 7v11" />
      <Rect x="53" y="46" width="7" height="10" rx="2" />
      <Circle cx="56.5" cy="44" r="3.6" />
    </G>
  </Svg>
);

export const GoalChatIcon = ({ size = 28 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <G {...goal}>
      <Path fill="#ffebd3" d="M22 25C22 13 31 7 42 7c12 0 19 8 19 18 0 6-2 11-6 15l4 10-13-6c-13 2-24-6-24-19Z" />
      <Path d="M4 35c0-12 9-20 21-20 12 0 21 8 21 20S35 55 22 54l-4-1-13 6 4-12q-5-5-5-12Z" />
      <G fill="#390c21" stroke="none">
        <Circle cx="19" cy="35" r="2.8" />
        <Circle cx="28" cy="35" r="2.8" />
      </G>
    </G>
  </Svg>
);

export const GoalMoviesIcon = ({ size = 28 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <G {...goal}>
      <Rect x="5" y="27" width="54" height="32" rx="5" />
      <Path fill="#390c21" d="M5 27h54v10H5z" />
      <Path fill="#390c21" d="m6 26-2-6q-1-3 3-4L54 4q3-1 4 2l1 5q1 3-2 4z" />
      <Path stroke="none" fill="#ffebd3" d="m8 19 8-2-3 7-5 1z m16-4 9-2-3 7-9 2z m18-5 9-2-3 7-9 2z M9 29h9l-4 5H6z m17 0h9l-4 5h-9z m17 0h9l-4 5h-9z" />
      <Path fill="#ffebd3" d="M27 41q0-2 2-1l10 6q2 1 0 2l-10 6q-2 1-2-1z" />
    </G>
  </Svg>
);

export const TopicRestaurantIcon = ({ size = 28 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <G {...goal}>
      <Path d="M10 6v16q0 7 7 9l-2 23q0 5 5 5t5-5l-2-23q7-2 7-9V6h-6v13h-1V6h-6v13h-1V6Z" />
      <Path d="m42 31-2 23q0 5 5 5t5-5l-2-23Z" />
      <Ellipse cx="45" cy="19" rx="11" ry="14" fill="#ffebd3" />
    </G>
  </Svg>
);

export const TopicShoppingIcon = ({ size = 28 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <G stroke="#450d30" strokeWidth={3.3} strokeLinejoin="round">
      <Path d="M8 22Q8.6 18 13 18H51Q55.4 18 56 22L61 55Q62 60 56 60H8Q2 60 3 55Z" fill="#ff8015" />
      <Path d="M20 24C19 10 24 4 32 4S45 10 44 24" fill="none" strokeWidth={8} strokeLinecap="round" />
      <Path d="M20 24C19 10 24 4 32 4S45 10 44 24" fill="none" stroke="#ffe9ba" strokeWidth={4.5} strokeLinecap="round" />
      <Path d="M32 49C29 47 21 41 21 36.5 21 31 27 29 32 33.5 37 29 43 31 43 36.5 43 41 35 47 32 49Z" fill="#ffe9ba" strokeWidth={2.5} />
    </G>
  </Svg>
);

export const TopicHealthIcon = ({ size = 28 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <G stroke="#450d30" strokeWidth={3.3} strokeLinejoin="round">
      <Path d="M32 58C28 57 3 40 3 23 3 11 11 5 20 6 25 6.5 29 10 32 14 35 10 39 6.5 44 6 53 5 61 11 61 23 61 40 36 57 32 58Z" fill="#ff8015" />
      <Path d="M29 19h6q2 0 2 2v6h6q2 0 2 2v6q0 2-2 2h-6v6q0 2-2 2h-6q-2 0-2-2v-6h-6q-2 0-2-2v-6q0-2 2-2h6v-6q0-2 2-2Z" fill="#ffe9ba" strokeWidth={2.6} />
    </G>
  </Svg>
);

export const TOPIC_ICON = {
  "Nhà hàng": TopicRestaurantIcon,
  "Mua sắm": TopicShoppingIcon,
  "Sức khỏe": TopicHealthIcon,
  "Giao tiếp": GoalChatIcon,
};

/** Little sparkle beside the result title (glyphs.tsx > Spark). */
export const Spark = ({ flip }) => (
  <Svg width={26} height={22} viewBox="0 0 30 24" style={flip ? { transform: [{ scaleX: -1 }] } : undefined}>
    <Path d="M3 20 9 9M14 17 18 3M20 20 28 11" stroke="#9F3D21" strokeWidth={3.2} strokeLinecap="round" fill="none" />
  </Svg>
);

/* ---------------- bottom-nav + close artwork (public/*.svg) ---------------- */
const NAV_XML = {
  home: `<svg viewBox="0 0 32 32"><path d="M3 12 Q2 11 3.5 10 L14.5 2 Q16 1 17.5 2 L29 10 Q30 11 29 13 L27 14 V28 Q27 30 25 30 H7 Q5 30 5 28 V14Z" fill="#390c21" stroke="#390c21" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M3.5 12 L16 3.5 L28.5 12" fill="none" stroke="#ffebd3" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 19 Q10 19 13 17.8 Q16 16.6 20 18 Q24 19.5 26 19 V28 H6Z" fill="#ff900c" stroke="none"/><path d="M12 29 V24 Q12 21 16 21 Q20 21 20 24 V29" fill="#ffebd3" stroke="#390c21" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><rect x="8" y="12" width="3" height="3" rx="0.6" fill="#ffebd3"/><rect x="14.5" y="9.8" width="3" height="3" rx="0.6" fill="#ffebd3"/><rect x="21" y="12" width="3" height="3" rx="0.6" fill="#ffebd3"/></svg>`,
  video: `<svg viewBox="0 0 32 32"><rect x="2" y="12" width="28" height="18" rx="3" fill="#390c21"/><rect x="4.3" y="14.2" width="23.4" height="13.5" rx="1.4" fill="#ff900c"/><path d="M3 13 L2 9 Q1.7 7.5 4 7 L25 1.8 Q27 1.2 27.6 3.4 L28.2 6.6 Q28.6 8 26.5 8.7Z" fill="#390c21" stroke="#390c21" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 7.6 L10 6.6 L8.7 10 L4.8 11Z M14 5.6 L18 4.6 L16.7 8 L12.8 9Z M22 3.6 L26 2.6 L24.7 6 L20.8 7Z" fill="#ffebd3" stroke="none"/><path d="M12 17 L20 21 L12 25Z" fill="#ffebd3" stroke="#390c21" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  // notebook with a plum ring-bound spine, ruled cream page and an orange bookmark ribbon
  notebook: `<svg viewBox="0 0 32 32"><rect x="5" y="3" width="22" height="26" rx="2.5" fill="#ffebd3" stroke="#390c21" stroke-width="2.6" stroke-linejoin="round"/><path d="M7.5 3 H11.5 V29 H7.5 Q5 29 5 26.5 V5.5 Q5 3 7.5 3Z" fill="#390c21" stroke="#390c21" stroke-width="2.6" stroke-linejoin="round"/><circle cx="8.3" cy="8" r="1.2" fill="#ffebd3"/><circle cx="8.3" cy="13" r="1.2" fill="#ffebd3"/><circle cx="8.3" cy="18" r="1.2" fill="#ffebd3"/><circle cx="8.3" cy="23" r="1.2" fill="#ffebd3"/><path d="M19 3 V12.5 L21.5 10.5 L24 12.5 V3Z" fill="#ff900c" stroke="#390c21" stroke-width="2" stroke-linejoin="round"/><path d="M14.5 17 H23.5 M14.5 21 H23.5 M14.5 25 H20" fill="none" stroke="#390c21" stroke-width="2" stroke-linecap="round"/></svg>`,
  flashcard: `<svg viewBox="0 0 32 32"><path d="M17 2 L28 5 Q30.8 5.7 30 9 L25 27 Q24.5 30 21.5 29 L10 26Z" fill="#ff900c" stroke="#390c21" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 6 L15.5 2.7 Q18.5 2 19.3 5.3 L23 22.5 Q23.7 25.5 20.5 26.3 L8 29.5 Q5 30.3 4.4 27 L1.5 10 Q1 7 3 6Z" fill="#ffebd3" stroke="#390c21" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.5 22 L10.4 11 L17 20 M8.8 18.5 L14.9 17" fill="none" stroke="#390c21" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  profile: `<svg viewBox="0 0 32 32"><path d="M4 30 Q5 21 16 21 Q27 21 28 30Z" fill="#ffebd3" stroke="#390c21" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 8 Q16 4 26 8 V21 Q26 26 16 26 Q6 26 6 21Z" fill="#ff900c" stroke="#390c21" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="16" cy="8.8" rx="10.8" ry="3.4" fill="#390c21"/><ellipse cx="16" cy="8.7" rx="8.4" ry="1.6" fill="#ff900c"/><path d="M11 4 Q16 1 21 4 V8 Q16 10 11 8Z" fill="#ffebd3" stroke="#390c21" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="16" cy="3.9" rx="5.7" ry="2.2" fill="#390c21"/><ellipse cx="16" cy="3.9" rx="3.7" ry="0.9" fill="#ffebd3"/><path d="M7 13 L9.2 13.7 M7 16.5 L9.2 17" fill="none" stroke="#390c21" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="15" cy="16" rx="2.3" ry="3" fill="#ffebd3"/><ellipse cx="15" cy="16" rx="1.55" ry="2.15" fill="#390c21"/><ellipse cx="14.6" cy="15.3" rx="0.55" ry="0.6" fill="#ffebd3"/><ellipse cx="21" cy="16" rx="2.3" ry="3" fill="#ffebd3"/><ellipse cx="21" cy="16" rx="1.55" ry="2.15" fill="#390c21"/><ellipse cx="20.6" cy="15.3" rx="0.55" ry="0.6" fill="#ffebd3"/><path d="M15 21 Q17.8 22 21 20 Q19.2 26 15 21Z" fill="#390c21" stroke="none"/></svg>`,
  close: `<svg viewBox="0 0 32 32"><g fill="none" stroke-linecap="round"><path d="M8 9.5L24 25.5M24 9.5L8 25.5" stroke="#DB782C" stroke-width="3.6"/><path d="M8 8L24 24M24 8L8 24" stroke="#FFEBD3" stroke-width="3.6"/></g></svg>`,
  // save-arrows/*.svg: bookmark (saved = colour, unsaved = grey like an inactive tab) + the four arrows
  save: `<svg viewBox="0 0 32 32"><path d="M6 29V6Q6 2 10 2H22Q26 2 26 6V29L16 23Z" fill="#ff900c" stroke="#390c21" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><rect x="7" y="4" width="18" height="7" rx="1" fill="#390c21" stroke="none" stroke-width="2.5"/><rect x="10" y="5.5" width="12" height="2" rx="1" fill="#ffebd3" stroke="none" stroke-width="2.5"/></svg>`,
  arrowUp: `<svg viewBox="0 0 32 32"><g transform="rotate(0 16 16)"><path d="M14.5 3Q16 1.5 17.5 3L29 15Q30 17 28 17H20.5V27Q20.5 29 18.5 29H13.5Q11.5 29 11.5 27V17H4Q2 17 3 15Z" fill="#ff900c" stroke="#390c21" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round"/><path d="M9 13L16 6" fill="none" stroke="#ffebd3" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></g></svg>`,
  arrowDown: `<svg viewBox="0 0 32 32"><g transform="rotate(180 16 16)"><path d="M14.5 3Q16 1.5 17.5 3L29 15Q30 17 28 17H20.5V27Q20.5 29 18.5 29H13.5Q11.5 29 11.5 27V17H4Q2 17 3 15Z" fill="#ff900c" stroke="#390c21" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round"/><path d="M9 13L16 6" fill="none" stroke="#ffebd3" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></g></svg>`,
  arrowLeft: `<svg viewBox="0 0 32 32"><g transform="rotate(270 16 16)"><path d="M14.5 3Q16 1.5 17.5 3L29 15Q30 17 28 17H20.5V27Q20.5 29 18.5 29H13.5Q11.5 29 11.5 27V17H4Q2 17 3 15Z" fill="#ff900c" stroke="#390c21" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round"/><path d="M9 13L16 6" fill="none" stroke="#ffebd3" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></g></svg>`,
  arrowRight: `<svg viewBox="0 0 32 32"><g transform="rotate(90 16 16)"><path d="M14.5 3Q16 1.5 17.5 3L29 15Q30 17 28 17H20.5V27Q20.5 29 18.5 29H13.5Q11.5 29 11.5 27V17H4Q2 17 3 15Z" fill="#ff900c" stroke="#390c21" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round"/><path d="M9 13L16 6" fill="none" stroke="#ffebd3" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></g></svg>`,
};

/** CSS `grayscale(1)` equivalent: every #rrggbb colour becomes its luminance grey. */
const grayscale = (xml) =>
  xml.replace(/#([0-9a-f]{6})/gi, (_, hex) => {
    const n = parseInt(hex, 16);
    const y = Math.round(0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255));
    const g = y.toString(16).padStart(2, "0");
    return `#${g}${g}${g}`;
  });

export const NAV_ICON = Object.fromEntries(Object.entries(NAV_XML).map(([k, x]) => [k, { on: x, off: grayscale(x) }]));

/* Review modes on the Flashcard screen (Kết hợp, Lật thẻ, Trắc nghiệm, Điền từ, Nghe chép, Nhại theo): hand-drawn
   32×32 like the tab icons (ink #390c21, orange #ff900c, cream #ffebd3). Like NAV_ICON: { on, off } XML strings
   (off = grayscale, for a mode that is not picked), drawn with <SvgXml>. */
const MODE_XML = {
  mix: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M2.5 22 16 15 29.5 22 16 29Z" fill="#ffebd3" stroke="#390c21" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M2.5 16 16 9 29.5 16 16 23Z" fill="#ff900c" stroke="#390c21" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M2.5 10 16 3 29.5 10 16 17Z" fill="#390c21" stroke="#390c21" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M6 10 16 5 26 10" fill="none" stroke="#ffebd3" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>`, // ket-hop.svg
  flip: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g transform="rotate(-13 12 14)"><rect x="4" y="3" width="17" height="22" rx="3" fill="#ffebd3" stroke="#390c21" stroke-width="2.5"/></g><rect x="11" y="7" width="18" height="23" rx="3" fill="#ff900c" stroke="#390c21" stroke-width="2.5"/><path d="M15 11H24" fill="none" stroke="#ffebd3" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M20 15 24 20 20 25 16 20Z" fill="#390c21" stroke="#390c21" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/></svg>`, // lat-the.svg
  quiz: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="2" width="26" height="28" rx="4" fill="#390c21" stroke="none" stroke-width="2.5"/><rect x="5.4" y="8" width="21.2" height="19.6" rx="1.6" fill="#ffebd3" stroke="none" stroke-width="2.5"/><rect x="11" y="4" width="10" height="2" rx="1" fill="#ff900c" stroke="none" stroke-width="2.5"/><path d="M8 14l2 2 3.5-4" fill="none" stroke="#390c21" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"/><rect x="16" y="12.7" width="8" height="2.6" rx="1.3" fill="#ff900c" stroke="none" stroke-width="2.5"/><path d="M8 22l2 2 3.5-4" fill="none" stroke="#390c21" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"/><rect x="16" y="20.7" width="8" height="2.6" rx="1.3" fill="#ff900c" stroke="none" stroke-width="2.5"/></svg>`, // trac-nghiem.svg
  fill: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g transform="rotate(45 16 16)"><path d="M10.5 3Q10.5 0 14 0H18Q21.5 0 21.5 3V24L16 34 10.5 24Z" fill="#ff900c" stroke="#390c21" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M11 6H21 M11 24H21" fill="none" stroke="#390c21" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M12.6 25.3H19.4L16 31Z" fill="#ffebd3" stroke="#ffebd3" stroke-width="0" stroke-linejoin="round" stroke-linecap="round"/><path d="M14 9V21" fill="none" stroke="#ffebd3" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><rect x="12" y="1.4" width="8" height="3.3" rx="1" fill="#ffebd3" stroke="none" stroke-width="2.5"/></g></svg>`, // dien-tu.svg
  dictate: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M4 22V15a12 12 0 0 1 24 0v7" fill="none" stroke="#390c21" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="M4 15a12 12 0 0 1 24 0" fill="none" stroke="#ffebd3" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/><rect x="2" y="16" width="9" height="13" rx="3" fill="#ff900c" stroke="#390c21" stroke-width="2.5"/><rect x="4" y="19" width="1.8" height="6" rx="1" fill="#ffebd3" stroke="none" stroke-width="2.5"/><rect x="21" y="16" width="9" height="13" rx="3" fill="#ff900c" stroke="#390c21" stroke-width="2.5"/><rect x="23" y="19" width="1.8" height="6" rx="1" fill="#ffebd3" stroke="none" stroke-width="2.5"/></svg>`, // nghe-chep.svg
  shadow: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M5 14V16a11 11 0 0 0 22 0V14M16 27V30M11 30H21" fill="none" stroke="#390c21" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><rect x="9.5" y="2" width="13" height="20" rx="6.5" fill="#ff900c" stroke="#390c21" stroke-width="2.5"/><path d="M11 9H14M11 13H14M21 9H18M21 13H18" fill="none" stroke="#390c21" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M13 6Q14 4.5 16 4.5" fill="none" stroke="#ffebd3" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`, // nhai-theo.svg
};
export const MODE_ICON = Object.fromEntries(Object.entries(MODE_XML).map(([k, x]) => [k, { on: x, off: grayscale(x) }]));

/* Section headings of Cài đặt học tập (Ngôn ngữ, Phụ đề, Khi tra từ, Ôn tập, Công cụ dev): hand-drawn 32×32, same
   palette. XML strings, drawn with <SvgXml>. */
export const SETTINGS_ICON = {
  language: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="#390c21"/><circle cx="16" cy="16" r="12.4" fill="#ff900c"/><path d="M16 3Q4 16 16 29Q28 16 16 3Z" fill="#ffebd3" stroke="#390c21" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round"/><path d="M3 16H29" fill="none" stroke="#390c21" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/></svg>`, // ngon-ngu.svg
  subtitles: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="1" y="3" width="30" height="26" rx="4" fill="#390c21" stroke="none" stroke-width="2.5"/><rect x="7" y="5.5" width="18" height="13" rx="1.4" fill="#ff900c" stroke="none" stroke-width="2.5"/><path d="M14 9L19 12L14 15Z" fill="#ffebd3" stroke="#ffebd3" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"/><rect x="3" y="6" width="2.4" height="3" rx="0.6" fill="#ffebd3" stroke="none" stroke-width="2.5"/><rect x="3" y="11" width="2.4" height="3" rx="0.6" fill="#ffebd3" stroke="none" stroke-width="2.5"/><rect x="3" y="16" width="2.4" height="3" rx="0.6" fill="#ffebd3" stroke="none" stroke-width="2.5"/><rect x="26.6" y="6" width="2.4" height="3" rx="0.6" fill="#ffebd3" stroke="none" stroke-width="2.5"/><rect x="26.6" y="11" width="2.4" height="3" rx="0.6" fill="#ffebd3" stroke="none" stroke-width="2.5"/><rect x="26.6" y="16" width="2.4" height="3" rx="0.6" fill="#ffebd3" stroke="none" stroke-width="2.5"/><rect x="5" y="21" width="7" height="2" rx="1" fill="#ffebd3" stroke="none" stroke-width="2.5"/><rect x="14" y="21" width="13" height="2" rx="1" fill="#ffebd3" stroke="none" stroke-width="2.5"/><rect x="8" y="24.5" width="16" height="2" rx="1" fill="#ff900c" stroke="none" stroke-width="2.5"/></svg>`, // phu-de.svg
  lookup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 7Q12 3 4 4Q2 4 2 6V24Q2 26 4 26Q12 25 16 29Q20 25 28 26Q30 26 30 24V6Q30 4 28 4Q20 3 16 7Z" fill="#ff900c" stroke="#390c21" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M16 7V28" fill="none" stroke="#390c21" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M6 9Q9 8.5 12 10M20 10Q23 8.5 26 9M6 14Q9 13.5 12 15M20 15Q23 13.5 26 14" fill="none" stroke="#ffebd3" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`, // khi-tra-tu.svg
  review: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="8" fill="#ff900c"/><path d="M3 14A13 13 0 0 1 27 9M29 18A13 13 0 0 1 5 23" fill="none" stroke="#390c21" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M29 4V11H22Z M3 28V21H10Z" fill="#390c21" stroke="#390c21" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M12 16L15 19L20 13" fill="none" stroke="#390c21" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg>`, // on-tap.svg
  dev: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M25 2.7A8.5 8.5 0 0 0 13 13L3 23A4.2 4.2 0 0 0 9 29L19 19A8.5 8.5 0 0 0 29.3 7L24 12L20 8Z" fill="#ff900c" stroke="#390c21" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="6.5" cy="25.5" r="1.6" fill="#390c21"/><path d="M9.5 21L15 15.5" fill="none" stroke="#ffebd3" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/></svg>`, // cong-cu-dev.svg
};

/* Lịch ôn (heading of the review forecast on the Flashcard screen): hand-drawn 32×32, same palette. XML string, drawn with <SvgXml>. */
export const CALENDAR_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><rect x="1" y="4" width="30" height="27" rx="5" fill="#390c21"/><path fill="#ff900c" d="M3.5 11V9Q3.5 6.5 6 6.5H26Q28.5 6.5 28.5 9V11Z"/><path fill="#ffebd3" d="M3.5 13.5H28.5V26Q28.5 28.5 26 28.5H6Q3.5 28.5 3.5 26Z"/><g fill="#ffebd3" stroke="#390c21" stroke-width="2"><rect x="7" y="1.5" width="4" height="7.5" rx="2"/><rect x="21" y="1.5" width="4" height="7.5" rx="2"/></g><g fill="#390c21"><circle cx="9" cy="18" r="1.8"/><circle cx="16" cy="18" r="1.8"/><circle cx="23" cy="18" r="1.8"/><circle cx="9" cy="24" r="1.8"/><circle cx="16" cy="24" r="1.8"/></g><rect x="20.2" y="21.2" width="5.6" height="5.6" rx="1.7" fill="#ff900c"/></svg>`; // calendar.svg

/* Search (magnifier): hand-drawn like the tab icons. As in the tab bar, it is grey and faded until "selected"
   (`on`: the search field is focused or holds text, or the subtitle search is open), full color when it is. */
const SEARCH_XML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M20 20L27.4 27.4" stroke="#390c21" stroke-width="7.2" stroke-linecap="round"/><path d="M23 23L27.4 27.4" stroke="#ff900c" stroke-width="2.6" stroke-linecap="round"/><circle cx="13.2" cy="13.2" r="11" fill="#ff900c" stroke="#390c21" stroke-width="2.8"/><path d="M6.5 13A7 7 0 0 1 13 6.5" stroke="#ffebd3" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>`; // search.svg
const SEARCH_ICON = { on: SEARCH_XML, off: grayscale(SEARCH_XML) };
/** Any hand-drawn XML icon: full color when `on`, else the tab bar's "not selected" look (grayscale, opacity 0.6). */
export const HandIcon = ({ xml, size = 20, on }) => <SvgXml xml={on ? xml : grayscale(xml)} width={size} height={size} style={{ opacity: on ? 1 : 0.6 }} />;
export const SearchIcon = ({ size = 20, on }) => <SvgXml xml={on ? SEARCH_ICON.on : SEARCH_ICON.off} width={size} height={size} style={{ opacity: on ? 1 : 0.6 }} />;

/* Rows of Cá nhân (Thời gian học, Từ đã lưu, Video đã xem, Chuỗi ngày học, Cài đặt học tập, Hướng dẫn sử dụng,
   Đăng xuất) and their "›": hand-drawn 32×32, same palette. XML strings, drawn with <SvgXml>. */
export const PROFILE_ICON = {
  time: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="2" y="12" width="28" height="18" rx="3" fill="#390c21"/><rect x="4.3" y="14.2" width="23.4" height="13.5" rx="1.4" fill="#ff900c"/><path d="M3 13 L2 9 Q1.7 7.5 4 7 L25 1.8 Q27 1.2 27.6 3.4 L28.2 6.6 Q28.6 8 26.5 8.7Z" fill="#390c21" stroke="#390c21" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 7.6 L10 6.6 L8.7 10 L4.8 11Z M14 5.6 L18 4.6 L16.7 8 L12.8 9Z M22 3.6 L26 2.6 L24.7 6 L20.8 7Z" fill="#ffebd3" stroke="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 17 L20 21 L12 25Z" fill="#ffebd3" stroke="#390c21" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`, // thoi-gian-hoc.svg
  saved: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M6 29V6Q6 2 10 2H22Q26 2 26 6V29L16 23Z" fill="#ff900c" stroke="#390c21" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><rect x="7" y="4" width="18" height="7" rx="1" fill="#390c21" stroke="none" stroke-width="2.5"/><rect x="10" y="5.5" width="12" height="2" rx="1" fill="#ffebd3" stroke="none" stroke-width="2.5"/></svg>`, // tu-da-luu.svg
  watched: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M5 10A13 13 0 1 1 3.5 19" fill="none" stroke="#390c21" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M2 4L2 11H9Z" fill="#390c21" stroke="#390c21" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="16" cy="16" r="9.4" fill="#ff900c"/><path d="M16 10V16L21 19" fill="none" stroke="#390c21" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round"/></svg>`, // video-da-xem.svg
  streak: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M17 2C17 10 27 11 27 19A11 11 0 0 1 5 19Q5 15 8 12Q8 16 12 16C15 13 8 9 17 2Z" fill="#ff900c" stroke="#390c21" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M16 28C9 27 12 21 16 18C17 21 24 25 16 28Z" fill="#ffebd3" stroke="#ffebd3" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/></svg>`, // chuoi-ngay-hoc.svg
  settings: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M26.70,13.43 29.86,14.03 29.86,17.97 26.70,18.57 25.38,21.75 27.20,24.41 24.41,27.20 21.75,25.38 18.57,26.70 17.97,29.86 14.03,29.86 13.43,26.70 10.25,25.38 7.59,27.20 4.80,24.41 6.62,21.75 5.30,18.57 2.14,17.97 2.14,14.03 5.30,13.43 6.62,10.25 4.80,7.59 7.59,4.80 10.25,6.62 13.43,5.30 14.03,2.14 17.97,2.14 18.57,5.30 21.75,6.62 24.41,4.80 27.20,7.59 25.38,10.25Z" fill="#ff900c" stroke="#390c21" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="16" cy="16" r="6.8" fill="#390c21"/><circle cx="16" cy="16" r="4" fill="#ffebd3"/></svg>`, // cai-dat.svg
  guide: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="#390c21"/><circle cx="16" cy="16" r="12.4" fill="#ff900c"/><path d="M7 13Q9 7 15 6" fill="none" stroke="#ffebd3" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/><path d="M12 13C12 7 22 8 20 14C19 16.5 16 16 16 19" fill="none" stroke="#390c21" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="16" cy="23.3" r="1.8" fill="#390c21"/></svg>`, // huong-dan.svg
  logout: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="3" width="16" height="26" rx="3" fill="#ff900c" stroke="#390c21" stroke-width="2.5"/><rect x="6" y="6" width="2" height="19" rx="1" fill="#ffebd3" stroke="none" stroke-width="2.5"/><rect x="11" y="12" width="11" height="8" rx="3" fill="#ffebd3" stroke="none" stroke-width="2.5"/><path d="M13 16H29M23 10L29 16L23 22" fill="none" stroke="#390c21" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/></svg>`, // dang-xuat.svg
  chevron: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M11 6L21 16L11 26" fill="none" stroke="#390c21" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>`, // chevron-right.svg
};
