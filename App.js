import { Image, Platform, StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { BeVietnamPro_400Regular, BeVietnamPro_500Medium, BeVietnamPro_600SemiBold, BeVietnamPro_700Bold } from "@expo-google-fonts/be-vietnam-pro";
import { Oswald_500Medium, Oswald_600SemiBold, Oswald_700Bold } from "@expo-google-fonts/oswald";
import { Literata_500Medium_Italic, Literata_600SemiBold_Italic } from "@expo-google-fonts/literata";
import { StoreProvider, useStore } from "./src/lib/store";
import { C, IMG, RATIO, shadowFloat } from "./src/theme";
import { Press, T } from "./src/components/ui";
import Navigation from "./src/navigation";
import StreakCelebration from "./src/components/StreakCelebration";
import { useImmersive } from "./src/lib/immersive";
import * as ScreenOrientation from "expo-screen-orientation";

// portrait everywhere; the video player turns the screen to landscape for its full-screen mode
if (Platform.OS !== "web") ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});

export default function App() {
  const [fontsLoaded] = useFonts({
    BeVietnamPro_400Regular,
    BeVietnamPro_500Medium,
    BeVietnamPro_600SemiBold,
    BeVietnamPro_700Bold,
    Oswald_500Medium,
    Oswald_600SemiBold,
    Oswald_700Bold,
    Literata_500Medium_Italic,
    Literata_600SemiBold_Italic,
  });
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Bar />
        <Shell fontsLoaded={fontsLoaded} />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

function Bar() {
  return <StatusBar style="dark" hidden={useImmersive()} />;
}

/** Full screen on a phone; on web the app sits in a 430px-wide column like the web version's phone frame. */
function Shell({ fontsLoaded }) {
  const { ready, toast, hideToast } = useStore();
  const insets = useSafeAreaInsets();
  const immersive = useImmersive(); // full-screen video: no status-bar gap
  return (
    <View style={s.outer}>
      <View style={[s.app, { paddingTop: immersive ? 0 : insets.top }]}>
        {ready && fontsLoaded ? (
          <>
            <Navigation />
            <StreakCelebration />
          </>
        ) : (
          <View style={s.loading} accessibilityLabel="Đang tải">
            <Image source={IMG.logo} style={{ width: 192, height: 192 / RATIO.logo }} resizeMode="contain" />
          </View>
        )}
        {toast && fontsLoaded && (
          <View key={toast.id} accessibilityRole="alert" style={[s.toast, { bottom: 80 + insets.bottom }]}>
            <T style={{ flex: 1, color: C.cream, fontSize: 14 }}>{toast.msg}</T>
            {toast.undo && (
              <Press
                onPress={() => {
                  hideToast();
                  toast.undo();
                }}
              >
                <T f="dispSB" style={{ color: C.apricot, fontSize: 16, textTransform: "uppercase" }}>
                  {toast.label ?? "Hoàn tác"}
                </T>
              </Press>
            )}
          </View>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  outer: { flex: 1, backgroundColor: Platform.OS === "web" ? "#e5e5e5" : C.cream, alignItems: "center" },
  app: { flex: 1, width: "100%", maxWidth: Platform.OS === "web" ? 430 : undefined, backgroundColor: C.cream, overflow: "hidden" },
  loading: { flex: 1, alignItems: "center", justifyContent: "center" },
  toast: { position: "absolute", left: 16, right: 16, zIndex: 50, flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 12, backgroundColor: C.plum, paddingHorizontal: 16, paddingVertical: 12, ...shadowFloat },
});
