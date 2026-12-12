import { useEffect, useRef } from "react";
import { Animated, Easing, Pressable, StyleSheet, View } from "react-native";
import { DefaultTheme, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SvgXml } from "react-native-svg";
import { C } from "./theme";
import { T } from "./components/ui";
import { NAV_ICON } from "./components/icons";
import { useStore } from "./lib/store";
import { t } from "./lib/i18n";

import AuthScreen from "./screens/AuthScreen";
import StartScreen from "./screens/StartScreen";
import HomeScreen from "./screens/HomeScreen";
import ExploreScreen from "./screens/ExploreScreen";
import WatchScreen from "./screens/WatchScreen";
import { NAV_BAR_H, navGone as gone, setNavCollapsed, useImmersive, useNavCollapsed, useNavHidden } from "./lib/immersive";
import FlashcardsScreen from "./screens/FlashcardsScreen";
import ReviewScreen from "./screens/ReviewScreen";
import ResultScreen from "./screens/ResultScreen";
import NotebookScreen from "./screens/NotebookScreen";
import WordDetailScreen from "./screens/WordDetailScreen";
import ProfileScreen from "./screens/ProfileScreen";
import SettingsScreen from "./screens/SettingsScreen";
import NotificationsScreen from "./screens/NotificationsScreen";
import HistoryScreen from "./screens/HistoryScreen";
import GuideScreen from "./screens/GuideScreen";

/** The Watch screen opened on top of a page outside the tabs (a word's page), so Back returns there; no tab bar below. */
function PlayerScreen(props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingBottom: insets.bottom, backgroundColor: C.cream }}>
      <WatchScreen {...props} />
    </View>
  );
}

const Root = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();
const VideoStack = createNativeStackNavigator();
const FlashStack = createNativeStackNavigator();

const stackOpts = { headerShown: false, contentStyle: { backgroundColor: C.cream } };
const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: C.cream, card: C.cream } };

/* Tab switch: cross-fade + a small slide toward the tab's side (progress is -1 for a tab on the left, 1 on the right). */
const tabTransition = {
  transitionSpec: { animation: "timing", config: { duration: 220, easing: Easing.out(Easing.cubic) } },
  sceneStyleInterpolator: ({ current }) => ({
    sceneStyle: {
      opacity: current.progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [0, 1, 0] }),
      transform: [{ translateX: current.progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [-24, 0, 24] }) }],
    },
  }),
};

function VideoTab() {
  return (
    <VideoStack.Navigator screenOptions={stackOpts}>
      <VideoStack.Screen name="Explore" component={ExploreScreen} />
      <VideoStack.Screen name="Watch" component={WatchScreen} />
    </VideoStack.Navigator>
  );
}

function FlashTab() {
  return (
    <FlashStack.Navigator screenOptions={stackOpts}>
      <FlashStack.Screen name="Flashcards" component={FlashcardsScreen} />
      <FlashStack.Screen name="Review" component={ReviewScreen} />
    </FlashStack.Navigator>
  );
}

function TabsScreen() {
  return (
    <Tabs.Navigator screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: C.cream }, ...tabTransition }} tabBar={(p) => <Nav {...p} />}>
      <Tabs.Screen name="HomeTab" component={HomeScreen} />
      <Tabs.Screen name="VideoTab" component={VideoTab} />
      <Tabs.Screen name="NotebookTab" component={NotebookScreen} />
      <Tabs.Screen name="FlashTab" component={FlashTab} />
      <Tabs.Screen name="ProfileTab" component={ProfileScreen} />
    </Tabs.Navigator>
  );
}

export default function Navigation() {
  const { started, onboarded } = useStore();
  // Entry: welcome (account / guest) → survey → Trang chủ
  const initial = !started ? "Auth" : !onboarded ? "Start" : "Tabs";
  return (
    <NavigationContainer theme={theme}>
      <Root.Navigator initialRouteName={initial} screenOptions={stackOpts}>
        <Root.Screen name="Auth" component={AuthScreen} initialParams={{ mode: "welcome" }} options={{ animation: "fade" }} />
        <Root.Screen name="Start" component={StartScreen} />
        <Root.Screen name="Tabs" component={TabsScreen} />
        <Root.Screen name="WordDetail" component={WordDetailScreen} />
        <Root.Screen name="Player" component={PlayerScreen} />
        <Root.Screen name="Result" component={ResultScreen} />
        <Root.Screen name="Settings" component={SettingsScreen} />
        <Root.Screen name="Notifications" component={NotificationsScreen} options={{ animation: "fade" }} />
        <Root.Screen name="History" component={HistoryScreen} />
        <Root.Screen name="Guide" component={GuideScreen} />
      </Root.Navigator>
    </NavigationContainer>
  );
}

/* ---------------- bottom nav ---------------- */
const NAV = [
  { name: "HomeTab", label: "Trang chủ", icon: "home" },
  { name: "VideoTab", label: "Video", icon: "video", root: "Explore" },
  { name: "NotebookTab", label: "Sổ từ", icon: "notebook" },
  { name: "FlashTab", label: "Flashcard", icon: "flashcard", root: "Flashcards" },
  { name: "ProfileTab", label: "Cá nhân", icon: "profile" },
];

function Nav({ state, navigation }) {
  const insets = useSafeAreaInsets();
  const { user, dueCards } = useStore(); // also re-renders the tab labels when the app language changes
  const immersive = useImmersive();
  const hidden = useNavHidden();
  // analysis sheet open: the bar slides down and the sheet gets the whole screen
  // The bar only slides over the screen (native driver, no layout work per frame); the screen is resized once, while
  // the bar still covers that strip: at the start when hiding, at the end when coming back.
  const collapsed = useNavCollapsed();
  useEffect(() => {
    if (hidden) setNavCollapsed(true);
    Animated.timing(gone, { toValue: hidden ? 1 : 0, duration: 280, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(({ finished }) => {
      if (finished && !hidden) setNavCollapsed(false);
    });
  }, [hidden]);
  if (immersive) return null; // full-screen video
  const due = user ? dueCards.length : 0; // cards due today, on the Flashcard tab (screens without the bell still show it)
  const height = NAV_BAR_H + insets.bottom;
  return (
    <View style={{ height: collapsed ? 0 : height, zIndex: 1 }}>
    <Animated.View
      accessibilityRole="tablist"
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? "no-hide-descendants" : "auto"}
      pointerEvents={hidden ? "none" : "auto"}
      style={[s.nav, { position: "absolute", left: 0, right: 0, bottom: 0, height, paddingBottom: insets.bottom, transform: [{ translateY: gone.interpolate({ inputRange: [0, 1], outputRange: [0, height] }) }] }]}
    >
      {NAV.map((item, i) => (
        <NavItem
          key={item.name}
          {...item}
          label={t(item.label)}
          badge={item.name === "FlashTab" ? due : 0}
          on={state.index === i}
          // like the web links, a tab always opens its first screen
          onPress={() => navigation.navigate(item.name, item.root ? { screen: item.root } : undefined)}
        />
      ))}
    </Animated.View>
    </View>
  );
}

function NavItem({ label, icon, on, onPress, badge }) {
  const pop = useRef(new Animated.Value(1)).current;
  const press = useRef(new Animated.Value(1)).current;
  const was = useRef(on);
  // the icon pops out with a little overshoot when it becomes active (.nav-pop)
  useEffect(() => {
    if (on && !was.current) {
      pop.setValue(0.82);
      Animated.sequence([
        Animated.timing(pop, { toValue: 1.04, duration: 176, useNativeDriver: true }),
        Animated.timing(pop, { toValue: 0.98, duration: 80, useNativeDriver: true }),
        Animated.timing(pop, { toValue: 1, duration: 64, useNativeDriver: true }),
      ]).start();
    }
    was.current = on;
  }, [on, pop]);
  const squeeze = (v) => Animated.timing(press, { toValue: v, duration: 100, useNativeDriver: true }).start();

  return (
    <Pressable accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={badge ? t("{label}, {n} thẻ cần ôn", { label, n: badge }) : undefined} onPress={onPress} onPressIn={() => squeeze(0.72)} onPressOut={() => squeeze(1)} style={s.item}>
      <Animated.View style={[s.iconWrap, { transform: [{ scale: press }] }]}>
        <Animated.View style={{ opacity: on ? 1 : 0.6, transform: [{ scale: Animated.multiply(pop, on ? 1.1 : 1) }] }}>
          <SvgXml xml={on ? NAV_ICON[icon].on : NAV_ICON[icon].off} width={28} height={28} />
        </Animated.View>
        {badge > 0 && (
          <View pointerEvents="none" style={s.badge}>
            <T f="dispSB" style={{ fontSize: 11, lineHeight: 14, color: C.cream }}>
              {badge > 99 ? "99+" : badge}
            </T>
          </View>
        )}
      </Animated.View>
      <T f={on ? "sansB" : "sansM"} style={{ fontSize: 13, color: on ? C.terra : C.plum }}>
        {label}
      </T>
    </Pressable>
  );
}

const s = StyleSheet.create({
  nav: { flexDirection: "row", borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.cream },
  item: { flex: 1, alignItems: "center", justifyContent: "center", gap: 2 },
  // count pill on the top-right of the icon: terra with a cream ring so it reads over the drawing
  badge: { position: "absolute", top: -2, left: 32, minWidth: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: C.cream, backgroundColor: C.terra, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  iconWrap: { height: 32, width: 56, alignItems: "center", justifyContent: "center" },
});
