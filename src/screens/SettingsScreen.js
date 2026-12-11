import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowLeft, BookOpen, ChevronDown, ChevronRight, ChevronUp, Film, Globe, RefreshCw, Wrench } from "lucide-react-native";
import { C, shadowFloat } from "../theme";
import { Btn, FilterChip, IconBtn, Press, Radio, Switch, T } from "../components/ui";
import GoalPicker from "../components/GoalPicker";
import { useStore } from "../lib/store";
import { useBack } from "../lib/nav";
import { t } from "../lib/i18n";

export default function SettingsScreen() {
  const back = useBack();
  const insets = useSafeAreaInsets(); // no tab bar here: keep the last rows clear of the system bar
  const { settings: st, setSettings, lang, setLanguage, user, devResetNotifs, devReplayCheckIn, devNextDay, devRealTime, dayOffset, dueCards, showToast, goalCards } = useStore();
  const [picker, setPicker] = useState(false);
  const [goalPicker, setGoalPicker] = useState(false);

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 16, paddingBottom: 4, paddingTop: 8 }}>
        <IconBtn accessibilityLabel={t("Quay lại")} onPress={back} style={{ marginLeft: -8 }}>
          <ArrowLeft size={24} color={C.plum} />
        </IconBtn>
        <T f="dispB" style={{ fontSize: 32, lineHeight: 35 }}>
          {t("Cài đặt học tập")}
        </T>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 10, paddingHorizontal: 16, paddingBottom: 24 + insets.bottom, paddingTop: 10 }}>
        <Section icon={<Globe size={24} color={C.plum} />} title={t("Ngôn ngữ")}>
          {[
            { v: "vi", t: "Tiếng Việt" },
            { v: "en", t: "English" },
          ].map((o, i) => (
            <Pressable key={o.v} accessibilityRole="radio" accessibilityLabel={o.t} accessibilityState={{ checked: lang === o.v }} onPress={() => setLanguage(o.v)} style={[s.row, { paddingVertical: 12 }, i === 0 && s.divider]}>
              <T f="sansM" style={{ fontSize: 16 }}>
                {o.t}
              </T>
              <Radio on={lang === o.v} />
            </Pressable>
          ))}
        </Section>

        <View style={s.sep} />
        <Section icon={<Film size={24} color={C.plum} />} title={t("Phụ đề")}>
          <View style={[s.row, s.divider, { paddingVertical: 12 }]}>
            <T f="sansM" style={{ fontSize: 16 }}>
              {t("Tiếng Anh")}
            </T>
            <Switch label={t("Phụ đề tiếng Anh")} on={st.showEn} onChange={(v) => setSettings({ showEn: v })} />
          </View>
          <View style={[s.row, { paddingVertical: 12 }]}>
            <T f="sansM" style={{ fontSize: 16 }}>
              {t("Tiếng Việt")}
            </T>
            <Switch label={t("Phụ đề tiếng Việt")} on={st.showVi} onChange={(v) => setSettings({ showVi: v })} />
          </View>
        </Section>

        <View style={s.sep} />
        <Section icon={<BookOpen size={24} color={C.plum} />} title={t("Khi tra từ")}>
          {[
            { v: true, t: t("Tự dừng video"), d: t("Dừng video khi tra từ để xem nghĩa") },
            { v: false, t: t("Tiếp tục phát"), d: t("Vẫn phát video khi tra từ") },
          ].map((o, i) => (
            <Pressable key={o.t} accessibilityRole="radio" accessibilityState={{ checked: st.autoPause === o.v }} onPress={() => setSettings({ autoPause: o.v })} style={[s.row, { paddingVertical: 10 }, i === 0 && s.divider]}>
              <View style={{ flex: 1 }}>
                <T f="sansM" style={{ fontSize: 16 }}>
                  {o.t}
                </T>
                <T style={{ fontSize: 12.5, color: C.plumMute }}>{o.d}</T>
              </View>
              <Radio on={st.autoPause === o.v} />
            </Pressable>
          ))}
        </Section>

        <View style={s.sep} />
        <Section icon={<RefreshCw size={24} color={C.plum} />} title={t("Ôn tập")}>
          <Pressable onPress={() => setGoalPicker(true)} accessibilityLabel={t("Mục tiêu mỗi ngày")} style={[s.row, s.divider, { paddingVertical: 12 }]}>
            <T f="sansM" style={{ fontSize: 16 }}>
              {t("Mục tiêu mỗi ngày")}
            </T>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <T f="dispSB" style={{ fontSize: 18, color: C.terra }}>
                {t("{n} thẻ", { n: goalCards })}
              </T>
              <ChevronRight size={18} color={C.plum} />
            </View>
          </Pressable>
          <View style={[s.row, s.divider, { paddingVertical: 10 }]}>
            <View style={{ flex: 1 }}>
              <T f="sansM" style={{ fontSize: 16 }}>
                {t("Nhắc ôn hằng ngày")}
              </T>
              <T style={{ fontSize: 12.5, color: C.plumMute }}>{t("Nhắc bạn ôn lại các thẻ từ đã học")}</T>
            </View>
            <Switch label={t("Nhắc ôn hằng ngày")} on={st.remind} onChange={(v) => setSettings({ remind: v })} />
          </View>
          <Pressable disabled={!st.remind} onPress={() => setPicker(true)} accessibilityLabel={t("Thời gian nhắc ôn")} style={[s.row, { paddingVertical: 12 }, !st.remind && { opacity: 0.5 }]}>
            <T f="sansM" style={{ fontSize: 16 }}>
              {t("Thời gian nhắc ôn")}
            </T>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <T f="dispSB" style={{ fontSize: 18, color: C.terra }}>
                {st.remindAt}
              </T>
              <ChevronRight size={18} color={C.plum} />
            </View>
          </Pressable>
        </Section>

        {/* development builds only: reset demo state to look at the UI again */}
        {__DEV__ && user && (
          <>
            <View style={s.sep} />
            <Section icon={<Wrench size={24} color={C.plum} />} title={t("Công cụ dev")}>
              {[
                { label: t("Đánh dấu thông báo là chưa đọc"), run: devResetNotifs, done: t("Đã đặt lại thông báo") },
                { label: t("Điểm danh lại hôm nay"), run: devReplayCheckIn },
                // fake the clock a day ahead, so cards scheduled for tomorrow come due (lịch ôn kiểu Anki)
                { label: dayOffset ? t("Tua lịch ôn thêm 1 ngày (đang +{n})", { n: dayOffset }) : t("Tua lịch ôn sang ngày mai"), run: devNextDay, done: t("Đã tua thêm 1 ngày") },
                ...(dayOffset ? [{ label: t("Về thời gian thực"), run: devRealTime, done: t("Đã về thời gian thực") }] : []),
              ].map((o, i) => (
                <Pressable
                  key={o.label}
                  onPress={() => {
                    o.run();
                    if (o.done) showToast(o.done);
                  }}
                  style={[s.row, { paddingVertical: 12 }, i === 0 && s.divider]}
                >
                  <T f="sansM" style={{ fontSize: 16 }}>
                    {o.label}
                  </T>
                  <ChevronRight size={18} color={C.plum} />
                </Pressable>
              ))}
            </Section>
          </>
        )}
      </ScrollView>

      <GoalPicker visible={goalPicker} onClose={() => setGoalPicker(false)} />
      {picker && (
        <TimePicker
          value={st.remindAt}
          onClose={() => setPicker(false)}
          onDone={(v) => {
            setSettings({ remindAt: v });
            setPicker(false);
          }}
        />
      )}
    </View>
  );
}

function Section({ icon, title, children }) {
  return (
    <>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        {icon}
        <T f="dispSB" style={{ fontSize: 26, lineHeight: 30 }}>
          {title}
        </T>
      </View>
      <View style={s.card}>{children}</View>
    </>
  );
}

/** Common reminder times, one tap each (the steppers below fine-tune any other time). */
const TIME_PRESETS = ["07:00", "12:00", "19:30", "21:00"];

/** Stand-in for the web's <input type="time">: suggested times + hour / minute steppers. */
function TimePicker({ value, onClose, onDone }) {
  const [h0, m0] = value.split(":").map(Number);
  const [h, setH] = useState(h0);
  const [m, setM] = useState(m0);
  const pad = (n) => String(n).padStart(2, "0");
  const Col = ({ v, set, max, step }) => (
    <View style={{ alignItems: "center", gap: 4 }}>
      <Press accessibilityLabel={t("Tăng")} onPress={() => set((v + step) % (max + 1))} style={s.step}>
        <ChevronUp size={26} color={C.plum} />
      </Press>
      <T f="dispB" style={{ fontSize: 48, lineHeight: 56, color: C.terra }}>
        {pad(v)}
      </T>
      <Press accessibilityLabel={t("Giảm")} onPress={() => set((v - step + max + 1) % (max + 1))} style={s.step}>
        <ChevronDown size={26} color={C.plum} />
      </Press>
    </View>
  );
  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose}>
        <Pressable style={s.sheet} onPress={() => {}}>
          <T f="dispSB" style={{ fontSize: 24, textAlign: "center" }}>
            {t("Thời gian nhắc ôn")}
          </T>
          <View accessibilityRole="radiogroup" accessibilityLabel={t("Giờ gợi ý")} style={{ marginTop: 12, flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
            {TIME_PRESETS.map((p) => {
              const [ph, pm] = p.split(":").map(Number);
              return (
                <FilterChip
                  key={p}
                  label={p}
                  on={h === ph && m === pm}
                  onPress={() => {
                    setH(ph);
                    setM(pm);
                  }}
                />
              );
            })}
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 16, marginVertical: 12 }}>
            <Col v={h} set={setH} max={23} step={1} />
            <T f="dispB" style={{ fontSize: 48, color: C.terra }}>
              :
            </T>
            <Col v={m} set={setM} max={59} step={5} />
          </View>
          <Btn block onPress={() => onDone(`${pad(h)}:${pad(m)}`)}>
            {t("Xong")}
          </Btn>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 14, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, paddingHorizontal: 14 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  divider: { borderBottomWidth: 1, borderBottomColor: C.line },
  sep: { marginVertical: 4, height: 1, backgroundColor: C.line },
  backdrop: { flex: 1, backgroundColor: "rgba(30,15,21,0.45)", alignItems: "center", justifyContent: "center", padding: 24 },
  sheet: { width: "100%", maxWidth: 360, borderRadius: 20, backgroundColor: C.cream, padding: 20, ...shadowFloat },
  step: { width: 48, height: 40, borderRadius: 10, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, alignItems: "center", justifyContent: "center" },
});
