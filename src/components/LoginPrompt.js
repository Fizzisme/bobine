import { Image, View } from "react-native";
import { C, IMG, RATIO } from "../theme";
import { useGo } from "../lib/nav";
import { t } from "../lib/i18n";
import { Header, HelpBtn, Press, T } from "./ui";

/** Shown instead of a tab's content when the visitor is a guest. */
// `guide`: the tab's section in Hướng dẫn, for the "?" in the header (guests see it on these tabs too)
export default function LoginPrompt({ title, body, guide }) {
  const go = useGo();
  return (
    <View style={{ flex: 1 }}>
      <Header>{guide && <HelpBtn section={guide} />}</Header>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 12, paddingHorizontal: 32, paddingBottom: 32 }}>
        <Image source={IMG.mascotTicket} style={{ width: 108, height: 108 / RATIO.mascotTicket }} resizeMode="contain" />
        <T f="dispB" style={{ fontSize: 34, lineHeight: 36, textTransform: "uppercase", textAlign: "center" }}>
          {title}
        </T>
        <T style={{ color: C.plum2, textAlign: "center" }}>{body}</T>
        <Press onPress={() => go("/login")} style={{ marginTop: 8, height: 54, width: "100%", maxWidth: 300, borderRadius: 12, backgroundColor: C.terra, alignItems: "center", justifyContent: "center" }}>
          <T f="dispSB" style={{ fontSize: 24, color: C.cream }}>
            {t("Đăng nhập")}
          </T>
        </Press>
        <Press onPress={() => go("/explore")}>
          <T f="sansSB" style={{ fontSize: 14, color: C.terra }}>
            {t("Xem video trước")}
          </T>
        </Press>
      </View>
    </View>
  );
}
