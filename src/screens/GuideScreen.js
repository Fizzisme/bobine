import { useRef } from "react";
import { Image, ScrollView, StyleSheet, View } from "react-native";
import { useRoute } from "@react-navigation/native";
import { SvgXml } from "react-native-svg";
import { ChevronRight } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { C, IMG, RATIO } from "../theme";
import { BackBtn, Header, Press, T, TChip, clamp, useVW } from "../components/ui";
import { NAV_ICON } from "../components/icons";
import { useStore } from "../lib/store";
import { useBack, useGo } from "../lib/nav";
import { t } from "../lib/i18n";

/**
 * How to use Bobine, one card per tab (same order and icons as the bottom nav). Opened from the "?" button in the
 * header of every tab (`/guide?s=<section>`: that tab's card is highlighted and scrolled into view) and from
 * Cá nhân → "Hướng dẫn sử dụng". Each card ends with "Thử ngay", which opens that tab.
 */
const SECTIONS = [
  {
    id: "home",
    icon: "home",
    title: "Trang chủ",
    href: "/home",
    steps: [
      "“Xem tiếp” mở lại video bạn đang xem dở, đúng chỗ đã dừng.",
      "Vé “Thẻ cần ôn hôm nay” cho biết hôm nay có bao nhiêu thẻ đến lượt ôn. Chạm vào để ôn ngay.",
      "Chip ngọn lửa trên cùng là chuỗi ngày học liên tiếp. Mở app mỗi ngày để giữ chuỗi nhé.",
      "Chọn một chủ đề hoặc lướt “Dành cho bạn” để tìm video hợp với trình độ.",
    ],
  },
  {
    id: "video",
    icon: "video",
    title: "Xem video",
    href: "/explore",
    steps: [
      "Tìm video theo chủ đề, hoặc gõ từ khoá vào ô tìm kiếm.",
      "Khi xem, chạm vào bất kỳ từ nào trong phụ đề để xem nghĩa, nghe phát âm và lưu vào Sổ từ.",
      "Gạch chân màu đánh dấu thứ đáng học: nét liền xanh dương là ngữ pháp, nét chấm vàng là từ vựng, nét đôi xanh lá là cụm từ.",
      "Chạm vào chỗ trống của một dòng phụ đề để tua tới câu đó. Nút bookmark trên dòng đang phát lưu cả câu.",
      "“Phân tích câu” giải thích ngữ pháp, từ vựng và cách đọc của câu đang phát. Nút bánh răng đổi tốc độ và phụ đề.",
    ],
  },
  {
    id: "notebook",
    icon: "notebook",
    title: "Sổ từ",
    href: "/notebook",
    login: true,
    steps: [
      "Mọi từ, cụm từ và câu bạn lưu nằm ở đây, kèm câu gốc trong video.",
      "Lọc theo Từ, Cụm từ, Câu và theo loại từ, hoặc tìm nhanh bằng ô tìm kiếm.",
      "Chạm một mục để xem lại đoạn video của câu đó, lịch ôn và các video khác có từ này.",
    ],
  },
  {
    id: "flashcards",
    icon: "flashcard",
    title: "Flashcard",
    href: "/flashcards",
    login: true,
    steps: [
      "Mỗi từ đã lưu là một thẻ. Số trên vé là số thẻ đến hạn ôn hôm nay.",
      "Chọn cách ôn: Lật thẻ, Trắc nghiệm, Điền từ, Nghe chép, Nhại theo, hoặc Kết hợp.",
      "Tự chấm mỗi thẻ: Quên (gặp lại sau 10 phút), Khó, Nhớ, Dễ. Nhớ càng chắc thì lần ôn sau càng xa.",
      "Lỡ chấm nhầm thì bấm “Hoàn tác” trên thông báo hiện ngay bên dưới.",
    ],
  },
  {
    id: "profile",
    icon: "profile",
    title: "Cá nhân",
    href: "/profile",
    login: true,
    steps: [
      "Xem tiến độ: số thẻ đã ôn hôm nay so với mục tiêu, tỉ lệ nhớ và số từ đã thuộc.",
      "Chạm “Đổi” để đổi mục tiêu thẻ mỗi ngày, “Đổi trình độ” để chọn lại trình độ.",
      "Vào “Cài đặt học tập” để đổi ngôn ngữ, phụ đề mặc định và giờ nhắc ôn.",
    ],
  },
];

export default function GuideScreen() {
  const go = useGo();
  const back = useBack();
  const { vw } = useVW();
  const insets = useSafeAreaInsets();
  const route = useRoute();
  const { user } = useStore();
  const focus = route.params?.s;
  const scrollRef = useRef(null);
  const scrolled = useRef(null); // the section already scrolled to (once per opening)
  const title = clamp(40, vw(14), 54);

  return (
    <View style={{ flex: 1 }}>
      <Header left={<BackBtn onPress={back} />} />
      <ScrollView ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={{ gap: 14, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 24 + insets.bottom }}>
        <View>
          <T f="dispB" style={{ fontSize: title, lineHeight: title * 1.08 }}>
            {t("HƯỚNG DẪN")}
          </T>
          <T style={{ fontSize: 14, color: C.plum2 }}>{t("Mỗi phần ứng với một tab ở thanh dưới cùng.")}</T>
        </View>

        {/* what Bobine is, in one breath */}
        <View style={s.intro}>
          <Image source={IMG.mascotCheer} style={{ width: 60, height: 60 / RATIO.mascotCheer }} resizeMode="contain" />
          <View style={{ flex: 1, minWidth: 0 }}>
            <T f="dispSB" style={{ fontSize: 19, lineHeight: 24 }}>
              {t("Học tiếng Anh qua phim")}
            </T>
            <T style={{ marginTop: 2, fontSize: 14, lineHeight: 20, color: C.plum2 }}>{t("Xem video thật, chạm vào từ để tra nghĩa, lưu lại và ôn bằng flashcard đúng lúc sắp quên.")}</T>
          </View>
        </View>

        {SECTIONS.map((sec) => {
          const on = sec.id === focus;
          return (
            <View
              key={sec.id}
              accessibilityLabel={t(sec.title)}
              onLayout={(e) => {
                // open on the tab the "?" was pressed on
                if (!on || scrolled.current === focus) return;
                scrolled.current = focus;
                const y = e.nativeEvent.layout.y;
                setTimeout(() => scrollRef.current?.scrollTo({ y: Math.max(0, y - 12), animated: true }), 60);
              }}
              style={[s.card, on && s.cardOn]}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <View style={s.icon}>
                  <SvgXml xml={NAV_ICON[sec.icon].on} width={26} height={26} />
                </View>
                <T f="dispSB" style={{ flex: 1, fontSize: 20, lineHeight: 24 }}>
                  {t(sec.title)}
                </T>
                {sec.login && !user && <TChip>{t("Cần đăng nhập")}</TChip>}
              </View>
              <View style={{ marginTop: 12, gap: 10 }}>
                {sec.steps.map((step, i) => (
                  <View key={i} style={{ flexDirection: "row", gap: 10 }}>
                    <View style={s.num}>
                      <T f="dispSB" style={{ fontSize: 12, lineHeight: 15, color: C.cream }}>
                        {i + 1}
                      </T>
                    </View>
                    <T style={{ flex: 1, fontSize: 14.5, lineHeight: 21 }}>{t(step)}</T>
                  </View>
                ))}
              </View>
              <Press onPress={() => go(sec.href)} hitSlop={8} style={s.try}>
                <T f="sansSB" style={{ fontSize: 14, color: C.terra }}>
                  {t("Thử ngay")}
                </T>
                <ChevronRight size={16} color={C.terra} />
              </Press>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  intro: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 14, backgroundColor: C.peach2, padding: 14 },
  card: { borderRadius: 14, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, padding: 16 },
  // the tab the "?" was pressed on
  cardOn: { borderWidth: 2.5, borderColor: C.terra },
  icon: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.peach, alignItems: "center", justifyContent: "center" },
  num: { marginTop: 1, width: 20, height: 20, borderRadius: 10, backgroundColor: C.terra, alignItems: "center", justifyContent: "center" },
  try: { marginTop: 12, alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 2 },
});
