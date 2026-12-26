# Bobine Design System

> Nguồn sự thật cho giao diện Bobine (bản mobile, Expo + React Native, chạy cả web).
> Token nằm ở [src/theme.js](src/theme.js), component dùng chung ở [src/components/ui.js](src/components/ui.js),
> icon vẽ tay ở [src/components/icons.js](src/components/icons.js). Bản này được port từ `bobine-web`
> (Next.js, `app/globals.css`) — khi thấy comment kiểu `.ticket`, `.film-v`, `.pop` là tên class CSS gốc bên web.
>
> **Quy tắc vàng:** dùng token và component có sẵn trước; chỉ thêm giá trị mới khi thật sự cần, và nếu thêm thì
> đưa vào `theme.js` / `ui.js` rồi cập nhật file này.

---

## 1. Tinh thần thương hiệu

**Bobine** (tiếng Pháp: cuộn phim) — app học tiếng Anh qua phim/video cho người Việt.

- **Chất liệu:** rạp phim cổ điển — dải phim có lỗ đục, vé xem phim có khấc, cuộn phim, bảng phân vai.
- **Cảm giác:** ấm, retro, vui tươi, "thủ công" — như poster rạp chiếu những năm 60–70 in trên giấy kem.
- **Linh vật:** một **cuộn phim màu cam** có mặt cười, tay chân que. Xuất hiện ở trạng thái rỗng, chào mừng, ăn mừng, cảnh báo.
- **Không phải:** UI SaaS phẳng lạnh, gradient neon, glassmorphism, dark mode, màu xanh dương mặc định.

Nguyên tắc thị giác:
1. **Nền kem, mực mận.** Không bao giờ nền trắng tinh, chữ đen tuyền.
2. **Viền mận 1.5px** là "nét vẽ" chính — card, ô nhập, nút outline đều có viền thay vì đổ bóng.
3. **Đất nung (terra) là màu hành động.** Mỗi màn hình có một CTA terra nổi bật.
4. **Tiêu đề Nunito đậm (800–900), thường VIẾT HOA**: tròn, thân thiện, vẫn đủ nặng như bảng hiệu rạp.
5. **Motif rạp phim** (dải phim, vé, ribbon) dùng có chủ đích ở điểm nhấn — không rải khắp nơi.

---

## 2. Màu sắc

### 2.1 Token (`C` trong `theme.js`)

| Token | Hex | Vai trò |
|---|---|---|
| `C.cream` | `#fef2e2` | **Nền app**, nền sheet/modal, màu chữ trên nền tối, màu "lỗ" của dải phim |
| `C.paper` | `#fff9f1` | **Nền card**, ô nhập, nút outline — sáng hơn cream một chút |
| `C.cream2` | `#f7e4cc` | Nền phụ (hiếm dùng) |
| `C.plum` | `#3a1b28` | **Màu chữ mặc định**, viền, dải phim, toast, nút `plum` |
| `C.plum2` | `#5c3a47` | Chữ phụ / mô tả (body description) |
| `C.plumMute` | `#6e5059` | Chữ mờ: meta, placeholder, thời lượng, chữ chưa active |
| `C.terra` | `#9f3d21` | **Màu nhấn chính**: CTA, link, trạng thái chọn, số liệu nổi bật, progress fill |
| `C.terra2` | `#82301a` | Cạnh dưới (edge) của nút 3D `ChunkyBtn` |
| `C.apricot` | `#fda363` | Nhấn phụ: highlight từ đang tra, nhãn nghiêng, chữ "Hoàn tác" trên toast |
| `C.gold` | `#f6bd3c` | Vàng đèn rạp: chỉ cho hiệu ứng ăn mừng (ngôi sao đổi video chính), không dùng cho chữ hay nền lớn |
| `C.peach` | `#fccaa7` | Chip/tag, nền icon tròn, thanh highlight của segmented control |
| `C.peach2` | `#fde2cc` | **Nền trạng thái chọn**, dòng phụ đề đang phát, card pitch, khối nổi bật |
| `C.line` | `#e3c8ae` | Đường kẻ chia, track progress, nút disabled |
| `C.ok` / `C.ok100` | `#2e6b4f` / `#dcebe1` | Đúng (quiz) — viền / nền |
| `C.bad` / `C.bad100` | `#a3263a` / `#f7dadc` | Sai (quiz) — viền / nền |
| `TAG.gram` / `vocab` / `phrase` | `#4a7fc1` / `#a87410` / `#3f9a6a` | Gạch chân phụ đề theo **thứ cần học**: ngữ pháp (cấu trúc, nét liền) / từ vựng (một từ, mọi loại từ, nét chấm) / cụm từ (nhiều từ, nét đôi). `vocab` được làm đậm để đạt ≥ 3:1 trên cream (3,7:1) và trên nền video tối. Cũng đánh dấu thẻ Ngữ pháp / Từ vựng trong "Phân tích câu" |
| `ROLE.s` / `v` / `o` / `c` / `a` / `j` / `x` | `#c4453c` / `#1f8794` / `#c2407e` / `#a0703a` / `#9b5fc0` / `#5f7189` / `#8c7b82` | Chỉ dùng trong "Phân tích câu": chủ ngữ / động từ / tân ngữ / bổ ngữ · tính từ / trạng ngữ · trạng từ / liên từ / thán từ. Nền nhạt = màu + `1A`; chữ nhỏ dùng `ROLE_INK`. Không trùng màu nào của `TAG` |

### 2.2 Bảng màu minh hoạ (chỉ cho SVG icon vẽ tay)

Icon trong `icons.js` dùng palette riêng, **không** dùng cho UI:
`#390c21` (nét mực), `#ff900c` / `#ff990e` (cam), `#ffebd3` (kem sáng), `#fff1dd` (lòng trắng mắt).

### 2.3 Overlay & trong suốt

- Lớp phủ tối: `rgba(30,15,21,α)` — `0.45` backdrop modal, `0.8–0.82` badge trên video, `0.35` nút play lớn.
- Chữ/kẻ kem trên nền tối: `rgba(254,242,226,0.5–0.6)` (vd. đường đứt nét trong ticket).

### 2.4 Cặp màu được phép (độ tương phản)

| Chữ / nền | Dùng được? |
|---|---|
| plum / cream, paper, peach, peach2, apricot | ✅ luôn |
| terra / cream, paper (~6:1) | ✅ cho chữ và link |
| plumMute / cream, paper (~6:1) | ✅ cho chữ phụ |
| cream / terra, plum | ✅ (chữ trên nút) |
| cream / apricot, apricot / cream | ❌ không dùng cho chữ |
| plum / terra | ❌ |

---

## 3. Typography

### 3.1 Font (`F` trong `theme.js`)

Mỗi weight là một family riêng (Android bỏ qua `fontWeight`) — **không dùng `fontWeight`**, chọn key font.

| Key | Font | Dùng cho |
|---|---|---|
| `sans` | Nunito 400 | Nội dung (mặc định của `<T>`) |
| `sansM` | Nunito 500 | Label tab chưa chọn, nhấn nhẹ |
| `sansSB` | Nunito 600 | Link "Xem tất cả", chip, label form, dòng phụ đề active |
| `sansB` | Nunito 700 | Label tab đang chọn |
| `disp` | Nunito 700 | Số trên badge thời lượng |
| `dispSB` | Nunito 800 | **Chữ trên nút**, tiêu đề card, title thanh `SubBar` |
| `dispB` | Nunito 900 | **Tiêu đề trang/section**, số liệu lớn |
| `quote` / `quoteSB` | Literata Italic | Câu ví dụ, trích dẫn |

### 3.2 Thang cỡ chữ

| Vai trò | Font | Size / line-height |
|---|---|---|
| Hero số (vd. số thẻ cần ôn) | dispB | 46–76, thường `clamp(56, vw(19), 76)` |
| Tiêu đề trang (hero) | dispB, UPPERCASE | 32–46 (`clamp(34, vw(11), 46)`), lh ≈ 1.06× |
| Lời chào trang chủ | dispB | 34 / 39 |
| Tiêu đề section | dispB | 26 / 30 |
| Title `SubBar` | dispSB | 24 |
| Nút / CTA | dispSB | 18–24 (mặc định `Btn` = 20, `Ribbon` = 22 UPPERCASE) |
| Tiêu đề card | dispSB | 18–20 / 22–24 |
| Phụ đề video | sans / sansSB | 16 |
| Body | sans | 15 (mặc định) |
| Body phụ, link | sans / sansSB | 13–14 |
| Meta, chip | sans / sansSB | 12.5 |
| Nhỏ nhất | — | 11 (hạn chế) |

### 3.3 Quy tắc chữ

- **Luôn dùng `<T f="…">`** thay vì `<Text>`. `T` tự nới `lineHeight` tối thiểu (Nunito ×1.25 cho cả tiêu đề và body, Literata ×1.3) để **dấu tiếng Việt trên chữ hoa không bị cắt** trên iOS. Trên iOS, `T` còn thêm một khoảng `paddingTop` nhỏ (1–6px, tính theo cỡ chữ và line-height) cho dòng đầu: dấu cao nhất của Nunito (hỏi / ngã trên chữ hoa có mũ như Ẩ, Ễ) lên tới ~1,05 em, dấu chấm chữ i ~0,74 em, cao hơn phần trên dòng mà line-height 1,25× chừa ra, nên iOS cắt mất. Khoảng cách giữa các dòng không đổi. Chữ viết hoa có giãn chữ (`letterSpacing`) thì viết hoa bằng `toUpperCase()` trong JS, không dùng `textTransform` (iOS để sót "ả" thành chữ thường).
- Tiêu đề hai tông: dòng 1 màu plum, dòng 2 màu terra bằng `<T>` lồng nhau. Ví dụ: "Chào {name}," / **"xem gì hôm nay?"** (terra); "HỌC TIẾNG ANH" / **"QUA PHIM"** (terra).
- UPPERCASE: tiêu đề hero, chữ trên `Ribbon`/`ChunkyBtn`, nhãn chế độ (KẾT HỢP, LẬT THẺ…), label ticket. Không viết hoa body.
- Chữ dưới tiêu đề có thể thêm nét cọ `Brush` (terra) để nhấn.

---

## 4. Layout & khoảng cách

- **Khung app:** full màn hình trên điện thoại; trên web nằm giữa cột **max 430px**, ngoài nền `#e5e5e5`. Khi tính theo bề rộng dùng `useVW()` (đã kẹp 430) và `clamp(min, v, max)` — **không** dùng `Dimensions.get("window").width` trực tiếp.
- **Gutter ngang: 16px** (`Body`, `Header`). Popup/sheet: 16–20.
- **Thang spacing:** 2 · 4 · 6 · 8 · 10 · **12** · 14 · **16** · 20 · 24 · 28 · 32 · **36**.
  - `gap: 12` giữa các khối trong `Body` (mặc định).
  - `gap: 8–10` trong một hàng (icon + chữ, nút cạnh nhau).
  - `gap: 36` giữa các section trên trang chủ.
  - Tiêu đề section → nội dung: `marginBottom: 16`.
- **Lưới 2 cột:** width = `(min(width,430) - 32 - 12) / 2`.
- **Carousel ngang:** card ≈ `min(270, 72% width)`, `snapToInterval = cardW + 16`, tràn ra mép bằng `marginHorizontal: -16` + `paddingHorizontal: 16`.
- **Chiều cao chuẩn:** nút 50 (`Btn`), CTA lớn 54, ribbon 50–60, nút nhỏ 40–44, ô nhập 46–54, chip 24–28, dòng list ≥ 56, nút icon 40×40, thanh tab 70 + safe-area.

---

## 5. Bo góc, viền, đổ bóng

### Bo góc
| Giá trị | Dùng cho |
|---|---|
| 3–6 | Dải phim (`Film` = 6, ảnh bên trong = 3), nhãn nghiêng, thẻ flashcard (6) |
| 7 | Chip (`TChip`), nút speak nhỏ |
| 10 | Ô nhập, search, segmented control, nút vuông nhỏ |
| **12** | **Nút**, toast, thumbnail video trong carousel |
| **14** | **Card**, option chọn, popover |
| 16 | Bong bóng thoại |
| 20 | Modal giữa màn hình |
| 24–28 | Bottom sheet (góc trên) |
| tròn | Avatar, nút icon, nút play, chấm radio |

### Viền
- **Mặc định: `borderWidth: 1.5`, `borderColor: C.plum`** — card, ô nhập, nút outline, chip trạng thái.
- **Đang chọn:** `borderWidth: 2–2.5`, `borderColor: C.terra`, `backgroundColor: C.peach2`.
- **Đúng/sai:** `borderWidth: 2–2.5` với `C.ok`/`C.bad` + nền `ok100`/`bad100`.
- **Đứt nét (`dashed`):** đường xé vé trong ticket (kem 50%), khung "bài test" (terra trên peach2).
- **Đường chia:** `1px C.line` (hoặc `Hr`).

### Đổ bóng — dùng ít
UI chủ yếu **phẳng + viền**. Chỉ có 2 bóng:
- `shadowFloat` — toast, popover tra từ, modal (nổi lên trên nội dung).
- `shadowSheet` — bottom sheet (bóng hắt lên trên).

---

## 6. Motif rạp phim (component trong `ui.js`)

| Component | Mô tả | Khi nào dùng |
|---|---|---|
| `Film variant="h"/"v"/"l"` | Khung mận có lỗ đục (trên-dưới / trái-phải / trái) bao thumbnail | Thumbnail video trong list, "Xem tiếp" |
| `Perf` | Dải đục lỗ ngang 16px (plum hoặc `terra`) | Viền trên của card pitch, header khối |
| `Holes` | Hàng lỗ kem tự cắt theo khung | Tự dựng motif phim mới |
| `Ticket` | Khối có khấc tròn hai bên giữa (màu khấc = màu nền phía sau) | Card "Thẻ cần ôn hôm nay", khối thống kê |
| `Scallop` | Mép răng cưa hai bên (khấc 7px mỗi 22px) | Mặt thẻ flashcard |
| `Ribbon variant="video"/"analysis"/"replay"` | Nút hình vé (ảnh PNG kéo giãn), chữ HOA | **CTA chính đặc trưng** (Ôn ngay, Lưu từ, Xem lại ở 00:12) |
| `Brush` | Nét cọ terra gạch dưới | Nhấn tiêu đề hero |
| `Spark` (icons.js) | 3 vạch "tỏa sáng" terra | Hai bên linh vật khi ăn mừng |
| `Dur` | Badge thời lượng góc phải dưới thumbnail | Mọi thumbnail video |
| Nhãn nghiêng | Khối terra/apricot `rotate: -1deg ~ -3deg`, radius 4 | Từ cần đoán trong quiz, nhãn nổi bật |

Ribbon: `video` = vé terra chữ kem; `analysis` = vé apricot chữ plum; `replay` = vé replay chữ kem. Icon bên trong lấy màu bằng `ribbonFg(variant)`.

---

## 7. Minh hoạ & linh vật (`IMG` trong `theme.js`)

Luôn giữ tỉ lệ bằng `RATIO.*`: `style={{ width: w, height: w / RATIO.mascotPeek }}`, `resizeMode="contain"`.

| Ảnh | Tâm trạng | Dùng ở |
|---|---|---|
| `mascotCheer` | vui, giơ tay | Chào mừng, pitch trang chủ, hoàn tất onboarding, chi tiết từ |
| `mascotPeek` | ló đầu | **Trạng thái rỗng / không tìm thấy** (64px), gợi ý nhỏ |
| `mascotTicket` | cầm vé | Yêu cầu đăng nhập (`LoginPrompt`, 108px), màn kết quả |
| `alertMascot` + `alertTicket` | cảnh báo | Hộp thoại vé (`NoticeDialog`); lỗi nhập liệu không dùng hộp thoại nữa |
| `loading[0..4]` | 5 khung hình | Animation loading dải phim |
| `reels`, `reviewStack` | — | Header Sổ từ, khối đếm thẻ Flashcard |
| `logo` | — | `Header` (h 36–44), màn loading (192px) |

---

## 8. Icon

- **Icon tiện ích:** `lucide-react-native`, `size` 16–24 (thường 20), `color={C.plum}` (hoặc `C.cream` trên nền tối, `C.terra` cho link). Icon "play"/"flame" có thể `fill` cùng màu.
- **Icon vẽ tay** (`icons.js`): nét mực `#390c21` dày, tô cam + kem, dùng cho **bottom nav, form (User/Mail/Lock/Eye), mục tiêu học, chủ đề**. Tab chưa chọn = bản **grayscale** tự sinh + opacity 0.6. Tab Flashcard có badge số thẻ đến hạn hôm nay (pill terra cao 18, viền cream 1.5, chữ dispSB 11 cream, góc trên phải icon; ẩn khi 0 hoặc là khách), nên màn nào không có chuông vẫn thấy có thẻ cần ôn. Bottom nav có 5 tab theo thứ tự: Trang chủ, Video, Sổ từ (icon cuốn sổ gáy plum, trang kem, ruy băng cam), Flashcard, Cá nhân. Sổ từ là tab riêng (không nằm trong Flashcard) để dễ thấy; thêm tab mới thì thêm cả vào `NAV` trong navigation.js lẫn path trong `lib/nav.js`.
- Icon trong vòng tròn: nền `C.peach`, 40×40, icon plum 20.
- Thêm icon vẽ tay mới: viewBox 32×32, cùng palette §2.2, `strokeLinejoin/linecap: round`. Icon dạng chuỗi XML (`NAV_ICON`, `MODE_ICON`, `PROFILE_ICON`, `SETTINGS_ICON`: tiêu đề mục ở Cài đặt học tập, cỡ 28: Ngôn ngữ (quả địa cầu), Phụ đề (màn hình có phụ đề), Khi tra từ (sách mở), Ôn tập (mũi tên vòng có ✓), Công cụ dev (cờ lê); chip chuỗi ngày ở Trang chủ dùng ngọn lửa `PROFILE_ICON.streak` cỡ 18) vẽ bằng `<SvgXml>`; `HandIcon({ xml, size, on })` vẽ một icon như vậy, `on` = đủ màu, không `on` = xám + opacity 0.6 như tab chưa chọn. Không dùng icon lucide ở chỗ đã có icon vẽ tay; bỏ `width`/`height` trong thẻ `<svg>` để kích thước do chỗ dùng quyết định.

---

## 9. Component dùng chung (`ui.js`)

| Component | Ghi chú |
|---|---|
| `T` | Text chuẩn (Nunito 15, plum). `f` = key font. Tự nâng line-height tối thiểu (disp/sans 1.25, quote 1.3) để không cắt dấu tiếng Việt. Thêm `tight` cho chữ **chỉ tiếng Anh** cỡ lớn (từ chính ở Sổ từ, mặt thẻ Flashcard): cho phép 1.1 để các dòng không bị xa nhau khi xuống dòng. |
| `Press` | Pressable có phản hồi nhấn (scale .95, opacity .85). `noFeedback` để tắt. |
| `Pop k={…}` | Fade + trượt lên 160ms, chạy lại khi `k` đổi. |
| `Header` | Logo + tagline "HỌC TIẾNG ANH / QUA PHIM" (bỏ bằng `tag={false}`), slot bên phải. Không đặt nút tắt sang tab Video ở slot này (Sổ từ, trang chi tiết từ, Flashcard đều không có): tab Video đã nằm ở bottom nav. |
| `BackBtn` | Nút quay lại dùng chung cho mọi màn con: `IconBtn` tròn 40 + `ChevronLeft` 24 plum, kéo sát mép (`marginLeft -8`, `marginRight -6`). Đặt trong `Header left={<BackBtn />}` (Thông báo, Đã xem, chi tiết từ, xem video), đầu trang Cài đặt, `SubBar` (phiên ôn), thanh trên của khảo sát và bài kiểm tra trình độ; hàng chứa nó có lề ngang 16 như `Header`. Không tự dựng nút back khác (không dùng `ArrowLeft`, không đổi cỡ icon). Ngoại lệ duy nhất: dòng "‹ Tốc độ phát" trong menu cài đặt video là nút về cấp 1 của menu, không phải nút back trang. |
| `HelpBtn` | Nút "?" ở slot phải của `Header` trên **cả 5 tab**, kể cả màn mời đăng nhập của khách (`LoginPrompt guide`). Vẽ giống chuông lúc chưa bấm: vòng tròn kem viền mực 2.3 + dấu ? mực, **không tô cam**, cỡ 32 trong ô tròn 40, bóp 0.72 khi nhấn. Đứng cạnh chuông (hoặc chip "Đăng nhập" của khách) thì cả hai nằm trong `HeaderIcons` (hàng cách nhau 4) để khoảng cách giữa hai icon như nhau ở mọi tab. Luôn mở Hướng dẫn từ đầu trang. |
| `CloseBtn` | **Mọi nút đóng / xoá "✕"** dùng component này, không dùng `X` của lucide: đĩa tròn nền plum, bên trong là dấu ✕ vẽ tay (`NAV_ICON.close`: kem có bóng cam), giống nút đóng ở trang đăng nhập. `size` = đường kính: 22 trong ô tìm kiếm, 26 ở hàng Đã xem, 28 trên card (tra từ, gợi ý lần đầu), 30 ở cột Script, 40 ở sheet / xem ảnh. Trên nền tối thêm viền kem 55%. Dấu ✗ "sai" trong bài ôn và "Lỗi hay gặp" là dấu chấm, không phải nút, nên vẫn dùng icon `X`. |
| `SubBar` | Hàng tên phiên ôn: mũi tên trái về **thẻ trước** (mờ ở thẻ đầu), bên phải là số thẻ và `CloseBtn` 32 để **thoát phiên**. |
| `Dialog` / `ConfirmDialog` | Hộp thoại giữa màn (cream, radius 20, nền phủ tối 45%); bản Confirm có 2 nút. |
| `NotifBell` | Chuông vẽ tay, chấm cam khi có thẻ cần ôn; khách → chip "Đăng nhập". |
| `IconBtn` | Nút tròn 40, `out` = viền plum. |
| `Body` | ScrollView với gutter 16, `gap: 12`. |
| `Btn v="pri"/"plum"/"apri"/"out"` | Nút 50px, radius 12, chữ dispSB 20. `block` để kéo full. |
| `Ribbon` | Xem §6. |
| `TChip` | Chip peach h24 radius 7, chữ sansSB 12.5 (level A2, B1…). |
| `Switch`, `Radio` | Bật = terra; tắt = `plumMute` (track đủ tương phản với nền). |
| `Speak` | Nút tròn terra có loa, đọc từ bằng `expo-speech`. |
| `FilterChip` | Một lựa chọn trong hàng lọc (chủ đề ở tab Video, loại từ ở Sổ từ): pill cao tối thiểu 36, radius 18, viền plum 1.5 nền paper; đang chọn nền + viền terra, chữ cream. Nhãn sansSB 13.5, `count` tuỳ chọn sansSB 12 (plumMute, peach khi chọn). Role `radio`, hàng chứa nó là `radiogroup`. |
| `SearchField` | Ô tìm h46 viền plum nền paper. Kính lúp vẽ tay `SearchIcon` 20 (icons.js): như tab chưa chọn (bản xám, opacity 0.6) khi ô trống và chưa focus, đủ màu khi đang gõ hoặc đã có chữ. Có chữ thì hiện `CloseBtn` 22 ở cuối để xoá nhanh; ô "Tìm trong phụ đề…" ở màn xem video cũng vậy. |
| `Hr` | Đường kẻ màu line. |
| `PulseDot` | Chấm chưa đọc có gợn sóng lan ra định kỳ. |
| `Dur small` | Badge thời lượng nhỏ cho thumbnail < ~110px, cách mép ảnh ~6px. |
| `ChunkyBtn` (AuthScreen) | Nút 3D có cạnh dưới (`edge` = terra2), lún xuống khi nhấn — chỉ dùng ở luồng chào mừng/đăng nhập. |

---

## 10. Pattern hay gặp

- **Card chuẩn:** `{ borderRadius: 14, borderWidth: 1.5, borderColor: C.plum, backgroundColor: C.paper, padding: 16 }`.
- **Option chọn được (radio/card):** h 50–58, radius 12–14; tắt = viền plum 1.5 + paper; bật = viền terra 2–2.5 + peach2; kèm `accessibilityRole="radio"` + `accessibilityState={{ checked }}`.
- **Segmented control:** khung viền plum radius 10 padding 3, thanh trượt `C.peach` radius 8 (AuthScreen).
- **Màn chào / Đăng nhập / Đăng ký / Kiểm tra trình độ / Đã sẵn sàng trên Android:** app vẽ tràn dưới thanh điều hướng (3 nút), nên mọi nút phải nằm trên nó (màn nào có nút sát đáy thì cộng `insets.bottom` vào khoảng chừa dưới): khối nút chào chừa `56 + insets.bottom`, sheet chừa `insets.bottom + 10`. Chiều cao sheet lấy theo **chỗ trống đo thật** (chiều cao màn hình trừ dải lỗ phim và phần đầu tối thiểu), không tính theo chiều cao cửa sổ. Khi mở sheet, phần đầu chỉ giữ linh vật (≈14% chiều cao màn hình) và dòng phụ đề, sheet lên sát dưới dòng đó để form Đăng ký vừa màn hình mà không phải cuộn.
- **Form đăng nhập / đăng ký:** lỗi báo **ngay tại ô**, không mở hộp thoại: viền 2 `bad`, nền `bad100`, dòng `CircleAlert` + chữ sansSB 13 `bad` dưới ô, ô rung nhẹ; sửa ô nào thì lỗi ô đó mất. Đăng ký báo mọi ô sai cùng lúc. Nút chính luôn bấm được (bấm khi thiếu thì hiện lỗi). Ô bắt buộc có dấu `*` màu `bad` sau nhãn. Dưới ô mật khẩu của Đăng nhập là một hàng: ô tick "Ghi nhớ đăng nhập" bên trái (bỏ tick thì mở lại app phải đăng nhập lại), "Quên mật khẩu?" bên phải, chữ thường, terra. Slogan màn chào: sansB 19 plum, ngắt dòng cố định trong chuỗi.
- **Hỏi lại trước khi thoát:** `ConfirmDialog` (ui.js) cho Đăng xuất và Dừng phiên ôn: nút outline = làm, nút terra = ở lại.
- **Ảnh bìa và ảnh đại diện:** mỗi ảnh có nút bút chì tròn 32 (paper, viền plum 1.5, `Pencil` 16); chưa làm chức năng đổi ảnh, bấm thì hiện toast.
- **Nhóm list (Cá nhân/Cài đặt):** card viền plum, mỗi dòng ≥56 có icon + label, chia bằng `1px C.line`. Ở Cá nhân, icon là bộ vẽ tay `PROFILE_ICON` (icons.js) cỡ 26: Thời gian học (máy quay), Từ đã lưu (bookmark), Video đã xem (đồng hồ quay lại), Chuỗi ngày học (ngọn lửa), Cài đặt học tập (bánh răng), Hướng dẫn sử dụng (dấu ?), Đăng xuất (cửa + mũi tên); dòng mở trang khác có "›" vẽ tay cỡ 18 (`PROFILE_ICON.chevron`).
- **Progress bar:** track `C.line` h6 radius 3, fill `C.terra` (onboarding: h12 radius 6).
- **Ticket CTA:** khối terra có khấc, số lớn dispB kem, label UPPERCASE, phần CTA ngăn bằng đường đứt nét kem 50%.
- **Link "Xem tất cả":** sansSB 14 terra + `ChevronRight` 16 terra.
- **Divider có chữ:** hai đường plum 1px kẹp icon + nhãn dispSB 19 ở giữa, chỉ là tiêu đề ngăn mục, không bấm được (vd. icon `CalendarDays` + "LỊCH ÔN" ở Flashcard).
- **Trạng thái rỗng:** `mascotPeek` 64 → tiêu đề dispSB 20 → gợi ý sans 14 plumMute, căn giữa → nút `Btn` dẫn sang bước tiếp theo (vd. "Khám phá video" ở Sổ từ, Đã xem; ở Flashcard ribbon chính đổi thành "KHÁM PHÁ VIDEO" khi Sổ từ trống).
- **Gợi ý lần đầu:** `mascotPeek` 48 + bong bóng (nền `peach2`, viền plum 1.5, radius 16, chữ sansSB 14) có nút `CloseBtn` 28. Chỉ hiện một lần trên mỗi máy: cờ lưu bằng `markTip(id)` / `tipSeen(id)` trong store (key riêng, không theo tài khoản). Hiện có `watch-tap` ("Chạm vào từ để xem nghĩa nhé!" trên danh sách phụ đề, tự tắt khi người dùng chạm từ đầu tiên).
- **Tài khoản mới ở Trang chủ:** video chưa mở lần nào thì card ghi "Bắt đầu với video này" (sansSB 13 terra), thay thanh tiến độ bằng gợi ý chạm từ, nút "Xem ngay". Sổ từ trống thì vé ghi "CHƯA CÓ THẺ" + "Xem video và lưu từ đầu tiên nhé.", CTA "Xem video" mở tab Video, không hiện "0 · Đã ôn xong hôm nay".
- **Chặn khách:** dùng `LoginPrompt` (mascotTicket, tiêu đề UPPERCASE dispB 34, nút terra 54 "Đăng nhập", link "Xem video trước").
- **Toast:** nền plum radius 12, chữ kem 14, nút hành động dispSB apricot UPPERCASE; gọi `showToast(msg, undo?, label?)` — tự ẩn sau 3.2s. Thao tác khó đảo ngược phải kèm Hoàn tác: chấm thẻ trong phiên ôn ("Đã chấm Quên · HOÀN TÁC", trừ thẻ cuối vì nó kết thúc phiên), bỏ lưu, xoá khỏi lịch sử xem, bỏ ngữ cảnh. Ở "Ngữ cảnh đã lưu", nút ★ nằm đầu hàng và nút bỏ nằm cuối hàng để khỏi bấm nhầm.
- **Thông báo (đọc / chưa đọc)** ([NotificationsScreen](src/screens/NotificationsScreen.js)): chưa đọc = nền `peach2` + viền terra 2 + `PulseDot` (chấm terra lan tỏa) góc phải, nhãn loại màu terra; đã đọc = card chuẩn (paper + viền plum 1.5), chữ mờ hơn (plum2/plumMute), không chấm. Bên trái: vé mini terra có số thẻ (ôn từ vựng) hoặc `Film variant="l"` + `Dur small` (gợi ý video). Lọc bằng tab dải phim (Tất cả / Từ vựng / Video, kèm số chưa đọc), mỗi tab vẫn chia Hôm nay / Trước đó.
- **Tab dải phim:** khung plum có `Holes` trên-dưới, tab tắt nền cream chữ plum, tab bật nền terra chữ kem (Sổ từ, Thông báo). Badge số: pill h18 — terra/kem khi tắt, kem/terra khi bật.
- **Lọc loại từ (Sổ từ):** chỉ có ở tab "Từ" và "Cụm từ" (câu không có loại từ; "Tất cả" trộn nhiều loại nên không lọc). Dưới tab dải phim là một hàng `FilterChip` cuộn ngang (xem §9): "Tất cả", rồi chỉ những loại mà tab đó đang có (thứ tự theo `POS_FILTERS` trong data.js: Danh từ, Động từ, Tính từ, Trạng từ). Không có loại nào thì ẩn cả hàng. Đổi tab thì bộ lọc về "Tất cả". Loại từ của một mục lấy bằng `posOf()` (trường `pos`, hoặc từ điển có sẵn cho từ đơn). Ở mọi tab, mỗi dòng có thêm chip loại từ nền `C.apricot` cạnh chip Từ / Cụm từ. ScrollView ngang nằm trong trang phải có `flexGrow: 0`, nếu không nó giãn ra và đẩy danh sách xuống đáy.
- **Thẻ lật (Flashcard):** chạm vào thẻ để lật, chạm lần nữa để lật lại, bao nhiêu lần cũng được. Thẻ quay 180° quanh trục dọc (460ms, ease in-out), mỗi mặt chỉ hiện ở nửa vòng quay của nó. Mặt trước ghi "Chạm để lật thẻ", mặt sau ghi "Chạm để lật lại". Cỡ chữ của từ (dispB) theo độ dài: ≤ 6 ký tự `clamp(52, vw(16), 64)`, ≤ 10 `clamp(40, vw(12), 50)`, dài hơn `clamp(30, vw(9), 40)` ở mặt trước; mặt sau nhỏ hơn một bậc (`44–52`, `34–42`, `28–36`). Từ đơn luôn một dòng (line-height 1,35×, quá rộng thì tự thu nhỏ tới 0,6×); cụm từ / câu được xuống dòng (1,25×, thấp hơn sẽ cắt chân chữ y, g, p trên Android). Cả hai mặt có chip loại mục, kèm chip loại từ (nền apricot) nếu biết. Ở mặt sau, chỗ ảnh phim là **đoạn video của đúng câu đó** (`Clip`, xem bên dưới), giống trang chi tiết Sổ từ: không tự phát, chạm vào hình để phát / dừng. Chạm vào video hay thanh điều khiển của nó không lật thẻ. Lật về mặt trước khi video đang phát thì video tự dừng (không để tiếng chạy sau lưng thẻ); lật lại thì vẫn ở chỗ đang dừng.
- **Lịch ôn kiểu Anki** ([srs.js](src/lib/srs.js)): theo thuật toán SM-2 của Anki, rút gọn. Mỗi mục trong Sổ từ có `srs = { ivl, ease, dueAt, reps, lapses }`: `ivl` = khoảng cách hiện tại (ngày, 0 = đang học), `ease` = độ dễ (bắt đầu 2.5, thấp nhất 1.3). Một thẻ đến hạn nếu `dueAt` trước nửa đêm hôm nay. Thẻ đang học có 4 mức cố định: 10 phút · 1 ngày · 3 ngày · 10 ngày. Thẻ đã vào ôn thì khoảng cách **tăng theo chính thẻ đó**: Khó = ivl×1.2, Nhớ = ivl×ease, Dễ = ivl×ease×1.3 (tối đa 1 năm). Ví dụ đang cách 10 ngày thì các nút là 10 phút · 12 ngày · 25 ngày · 1,1 tháng. **Quên** ở thẻ đang ôn = quên bài: thẻ rơi về lại mức đang học (10 phút / 1 / 3 / 10 ngày), ease giảm 0.2 nên sau này tăng chậm hơn; Khó giảm ease 0.15, Dễ tăng 0.15. Khoảng cách hiển thị: dưới 30 ngày là "n ngày", tới 1 năm là tháng có một số lẻ ("1,7 tháng"), trên đó là năm. Giai đoạn: Mới (chưa ôn lần nào) · Đang học (ivl 0) · Đang ôn · Đã thuộc (từ 21 ngày, như Anki); chấm màu: Mới `apricot`, Đang học `terra`, Đang ôn `plum2`, Đã thuộc `ok`.
  - **Thẻ lật:** thay "Ôn lại / Đã nhớ" bằng 4 nút cao 58 radius 12 chia đều một hàng: **một tông cam đất, đậm đến nhạt**, càng đậm thì thẻ quay lại càng sớm: **Quên** (nền `terra`, chữ cream), **Khó** (`apricot`), **Nhớ** (`peach`), **Dễ** (`paper`); ba nút sau chữ và viền plum. 4 ô đếm ở màn kết quả dùng cùng màu (`RATE_STYLE`). Trên hàng nút là câu hỏi "Bạn nhớ thẻ này thế nào?" và link terra "Giải thích" (`CircleHelp`), mở `Dialog` nói từng nút nghĩa là gì và thẻ này sẽ gặp lại sau bao lâu. Tên nút dispSB 20, bên dưới là khoảng cách tới lần gặp lại (sansSB 12), tính theo công thức trên: thẻ mới "<10 phút · 1 ngày · 3 ngày · 10 ngày", thẻ đã thuộc thì có thể là "<10 phút · 2 tháng · 4,2 tháng · 5,4 tháng". Quên luôn gặp lại sau 10 phút (vẫn nằm trong đống hôm nay). Hàng 4 nút này hiện ngay từ mặt trước (không có "Thẻ trước / Bỏ qua"): người học tự đánh giá luôn, hoặc chạm thẻ để lật xem đáp án rồi mới chấm.
  - **Trắc nghiệm / Điền từ** tự chấm: Điền từ đúng = Nhớ; Trắc nghiệm đúng chỉ = Khó (nhận ra nghĩa trong 4 đáp án dễ hơn tự nhớ ra); sai = Quên. **Điền từ:** thẻ không có chỗ trống liền mạch để điền (thẻ câu, hoặc cụm bị tách trong câu như "try … on") tự chuyển sang Trắc nghiệm, cố ý giữ vậy. Dưới câu tiếng Việt có `CardChips` (loại mục + loại từ) làm gợi ý. Trong lúc gõ, chỗ trống trong câu hiện luôn chữ đang gõ (màu `ok`, gạch chân) để thấy ngay nó điền vào đâu; gõ sai thì chữ đó chuyển `bad`. Ô nhập cao 54, chữ sansM 19 cố định (không đổi cỡ khi bắt đầu gõ, không cắt chân chữ). Không có dòng chữ kết quả. Gõ sai: ô viền `bad` 2 và lắc ngang ±8 (~0,2s), vẫn sửa được (gõ tiếp thì viền về plum). Gõ đúng: ô nền `ok100` viền `ok` có ✓ tròn, nảy 1,04×, chỗ trống trong câu hiện từ màu `ok` gạch chân, nút thành "Tiếp tục" (đúng ngay lần đầu = Nhớ, đúng sau khi đã sai = Khó). Hàng nút khi đang gõ: "Xem đáp án" (viền) + "Kiểm tra" (terra, rộng hơn). Bấm "Xem đáp án": chỗ trống hiện từ màu `terra`, chữ đã gõ trong ô chuyển `bad` gạch ngang để tự so, rồi hỏi "Bạn thuộc từ này chưa?" với 2 nút `RateButtons`: **Chưa thuộc** (Quên) · **Gõ nhầm thôi** (Khó), vì người học hay gõ nhầm chứ không phải quên. Trắc nghiệm: từ hỏi trong dải phim terra nghiêng dispB `clamp(26, vw(8), 34)` (dài > 10 ký tự: `clamp(22, vw(6.6), 28)`) + "nghĩa là gì?" dispB `clamp(24, vw(7.4), 30)`, line-height 1,3×. Mỗi đáp án là hàng radius 14, cao tối thiểu 54, đệm dọc 12 (cao theo nội dung, đáp án 2 dòng vẫn cách đều trên dưới), chữ 17 / 23. Không có dòng chữ kết quả: màu các đáp án đã đủ (đáp án đúng nền `ok100` viền `ok`, đáp án chọn sai nền `bad100` viền `bad`). Bấm "Kiểm tra" thì dấu ✓ (tròn `ok`) / ✗ (tròn `bad`) được **đóng dấu** vào ô tròn trống của đáp án: dấu rơi xuống từ 2,6× nghiêng −25°, ép xuống 0,88× rồi bật lên 1,08× và đứng ở 1× (260ms), cả ở đáp án đã chọn lẫn đáp án đúng. Ngay khi dấu chạm ô, đáp án chọn đúng nảy nhẹ (1 → 1,05 → 1, 100ms), chọn sai thì hàng nghiêng lên xuống ±1,6° quanh tâm (200ms), không lắc ngang. Tổng chưa tới 0,4 giây, không chặn bấm "Tiếp tục".
  - **Màn Flashcard:** số trên vé = thẻ đến hạn hôm nay; ngay dưới vé là 3 cụm chấm màu + nhãn + số: Mới, Đang học, Đang ôn (cùng tên giai đoạn với Sổ từ). Hết thẻ thì thay bằng "Hôm nay xong rồi! Ngày mai có n thẻ." và nút chính thành "ÔN SỚM" (ôn 10 thẻ sắp đến hạn nhất). Thứ tự từ trên xuống: tiêu đề → vé đếm thẻ → nhãn "Chọn cách ôn" (dispSB 20, plum) + lưới chế độ → nút "ÔN NGAY" (chọn cách ôn trước rồi mới bấm ôn). Header chỉ có logo, không có icon video. Sau nút là divider có chữ "LỊCH ÔN" (icon `CalendarDays`), rồi card "7 NGÀY TỚI": 7 cột, mỗi cột có số thẻ (dispB 15), cột cao 56 nền `cream2` với thanh đặc tỉ lệ theo số thẻ (hôm nay màu terra, các ngày khác plum), nhãn ngày "Nay", "T3"…"CN".
  - **Màn kết quả:** không có ảnh minh hoạ, chỉ tiêu đề "Hết suất ôn!" + linh vật cầm vé. Vé điểm ghi "a/b chính xác" chỉ với Trắc nghiệm và Điền từ (app tự chấm); các chế độ người học tự đánh giá ghi "Đã ôn n thẻ". Bỏ qua cả phiên thì vé ghi "Chưa chấm thẻ nào" + "Bạn đã bỏ qua cả n thẻ. Lịch ôn của chúng giữ nguyên.", ẩn 4 ô đếm và không cộng tiến độ tuần. Dưới vé điểm là 4 ô đếm Quên / Khó / Nhớ / Dễ (số dispB 22 cùng màu với nút), dòng "Bỏ qua n thẻ" chỉ khi có thẻ bỏ qua (không báo số thẻ ngày mai). Sau đó là card **Mục tiêu hôm nay** (paper, viền plum 1.5, radius 14): nhãn sansSB 12.5 viết hoa `plumMute`, số lớn dispB 40 + "/ 20 thẻ" (dispSB 22 plum2), thanh tiến độ cao 10 (nền `cream2`). Số chạy kiểu **đồng hồ công-tơ-mét**: bắt đầu từ số thẻ đã ôn trước phiên này, cột số trượt lên, mỗi thẻ một nấc, số mới vào từ dưới (ease-out, 350ms + 110ms/nấc, tối đa 1,4s, tối đa 40 nấc), thanh tiến độ chạy cùng lúc. Dừng lại thì số đổi màu (`terra`, hoặc `ok` nếu đạt mục tiêu) và nảy 1,18× một cái; nếu đạt mục tiêu thì một dấu ✓ tròn `ok` được đóng xuống bên phải (cùng kiểu đóng dấu với Trắc nghiệm). Hai nút nằm sát đáy màn (có khoảng trống co giãn phía trên, `paddingBottom` theo safe-area): "Ôn lại n thẻ" (plum) luôn có, ôn lại các thẻ Quên, nếu không có thẻ nào Quên thì ôn lại cả phiên; rồi "Quay về" (viền), về màn Flashcard.
  - **Tìm trong Sổ từ:** chỉ khớp với **chính từ / cụm từ** (từ đầu một từ), không khớp với câu gốc chứa nó; phần khớp tô nền `peach`. Không có từ tiếng Anh nào khớp thì tìm theo nghĩa tiếng Việt. Câu đã lưu chỉ tìm ở tab "Câu"; ở "Tất cả" có link "Xem n câu đã lưu có “…” ›". Ảnh mỗi dòng là khung hình gần thời điểm của câu (`thumbAt`), nên các từ cùng một video không giống hệt ảnh nhau.
  - **Sổ từ:** mỗi dòng theo thứ tự quan trọng: từ (dispSB 23, câu 21) → nghĩa tiếng Việt (sansM 15, `plum2`, 1 dòng) → chip Từ / Cụm từ / Câu và chip loại từ. Danh sách không hiện lịch ôn (xem ở trang chi tiết). **Trang chi tiết:** card "Lịch ôn" (paper viền plum radius 14) gồm chấm màu + tên giai đoạn, rồi 3 cột ngăn bằng `C.line`: Lần ôn tới, Đã ôn n lần, Đã quên n lần.
  - **Dữ liệu demo:** các mục mẫu có sẵn lịch sử ôn khác nhau (`SEED_SRS`). Trong Cài đặt → Công cụ dev có "Tua lịch ôn sang ngày mai" (cộng dồn từng ngày) và "Về thời gian thực", để xem thẻ đến hạn mà không phải chờ.
- **Đoạn video một câu** ([Clip](src/components/Clip.js)): Có prop `slow` (đang dùng ở Nhại theo): thêm nút tốc độ ở thanh điều khiển, cạnh thời gian (cao 24, radius 12, viền cream 55%, icon `Snail` + "1×"; bấm xoay vòng 1× → 0.75× → 0.5×, khác 1× thì nền `terra`), đổi tốc độ thật của player YouTube (`setRate`). cắt riêng một câu của video, từ lúc câu bắt đầu đến lúc câu kế tiếp bắt đầu (`clipEnd`). Khung plum có `Holes` trên dưới, hình 16:9, bên dưới hình là thanh điều khiển: nút tròn terra 28 (Play / Pause / ↻), thanh tua (track `#896f73`, phần đã chạy và núm cream 14) **chỉ trong khúc câu**, và thời gian tính từ đầu khúc ("0:01 / 0:03", Nunito 13.5 cream). Chạm vào hình để phát / dừng. Phát tới cuối câu thì tự dừng, hiện ↻ và lớp plum mờ, bấm lại thì phát lại từ đầu câu. Khi chưa phát lần nào thì hiện thumbnail + nút tròn terra 48 (viền cream 2.5) có Play; lúc đang tải thì thay bằng vòng xoay. Khi YouTube chen quảng cáo thì ẩn nút giữa và cho chạm xuyên xuống để bấm "Bỏ qua". Nếu player đã sẵn sàng mà bấm phát 6 giây vẫn không phản hồi (WebView bị treo, ví dụ sau hộp xin quyền micro), `Clip` tự tải lại player rồi phát tiếp. Dùng ở mặt sau flashcard và trang chi tiết mục trong Sổ từ, cả hai đều không tự phát. **Nút "Video gốc"** (`onOpenFull`, chỉ có ở trang chi tiết, không có trên flashcard): viên thuốc ở góc trên phải của hình (cao 28, radius 14, nền plum 82%, viền cream 55%, icon `Clapperboard` 14 + "Video gốc" sansSB 12.5 cream + `ChevronRight`). Khi hiện, nó nảy vào (spring, scale 0.6 → 1) rồi một vệt sáng cream quét ngang một lần (650ms), để mắt bắt được mà không lặp. Phát hết câu thì nút chuyển nền `terra` viền cream, ghi "Xem tiếp video gốc ›" và nảy + quét lại. Bấm thì dừng clip và mở video đầy đủ tại chỗ đang xem, bằng route `Player` của root stack (`go(href, { over: true })`): xếp chồng lên trang chi tiết, không có tab bar (có `paddingBottom` theo safe-area), Back quay về đúng trang từ. Ẩn khi đang có quảng cáo. Trang chi tiết có `paddingBottom` theo safe-area vì không có tab bar.
- **Nghe chép & Nhại theo** ([PracticeSteps](src/components/PracticeSteps.js)): hai chế độ ôn thứ 5 và 6 ở màn Flashcard (lưới chế độ thành 3 hàng × 2: Kết hợp, Lật thẻ / Trắc nghiệm, Điền từ / Nghe chép, Nhại theo; mỗi ô cao 54, radius 14, icon vẽ tay 24 (`MODE_ICON` trong icons.js: chồng lớp, hai lá bài, bảng có dấu ✓, bút chì, tai nghe, micro) cách chữ 8. Giống thanh tab: ô chưa chọn dùng bản xám tự sinh của icon + opacity 0.6, ô đang chọn mới hiện đủ màu). Cả hai dùng câu chứa từ (`card.sentence`) và `Clip` tự phát một lần ở đầu thẻ.
  - **Nghe chép:** tiêu đề "Nghe và gõ lại cả câu" (dispB 24), ô nhập nhiều dòng (paper, viền plum 1.5, radius 12), link terra "Gợi ý: xem nghĩa tiếng Việt" (bấm thì hiện câu tiếng Việt in nghiêng). "Kiểm tra" chấm **từng từ** (so theo chuỗi con chung dài nhất, bỏ hoa thường và dấu câu). Card kết quả (paper, viền 2 `ok` nếu đúng cả câu, `plum` nếu chưa; canh trái): dòng điểm dispSB 19 "Chính xác cả câu!" (`ok`) hoặc "Đúng 4/7 từ" (`terra`); rồi từng mục ngăn bằng vạch `line` 1px, mỗi mục có nhãn nhỏ sansSB 11.5 viết hoa `plumMute`: **CÂU GỐC** (từng từ dispB 20, đúng `ok`, sai/thiếu `bad` trên nền `bad100`, bên dưới là câu tiếng Việt in nghiêng plum2 15) và **BẠN GÕ** (sansM 16, từ sai gạch ngang `bad`; ẩn khi đúng cả câu). Không có "Gặp lại sau". Đủ từ = Nhớ, thiếu/sai từ nào = Khó (không bao giờ Quên: chép lại cả câu nghe được vốn khó, sai không có nghĩa là quên từ). Nút dưới khi đang gõ: "Bỏ qua" (viền) + "Kiểm tra"; sau khi chấm: "Sửa lại" (viền) + "Tiếp tục". **Bỏ qua** (Nghe chép, Nhại theo) sang thẻ kế mà không đổi lịch ôn của thẻ đó, vì hai chế độ này dài, nhiều lúc người học không muốn làm; màn kết quả đếm "Bỏ qua n thẻ".
  - **Nhại theo:** dưới `Clip` là câu tiếng Anh (dispB 24) + tiếng Việt, rồi card ghi âm (padding dọc 8, gap 4, cho dòng gợi ý "Nghe xong thì chạm để nói theo" không bị khuất trên màn thấp): nút micro tròn terra 76 (viền cream 3) trong khung 84; đang ghi thì nút thành nền `bad` với ô vuông dừng, có vòng `bad` toả ra (pulse 1.1s) và dòng "Đang ghi… 0:03 · chạm để dừng"; video gốc tự dừng khi đang ghi. Ghi xong có hàng "Giọng của bạn" (nền peach2, nút play terra 32, thời gian) để nghe lại so với video. Sau đó hàng chấm 3 nút dùng chung `RateButtons`: **Chưa giống** (Quên) · **Tạm được** (Khó) · **Giống rồi** (Nhớ). Chưa ghi thì chỉ có nút "Bỏ qua". Không có quyền micro thì hiện dòng báo màu `bad`. Ghi âm bằng `expo-audio`.
  - **Ngữ điệu (demo, [Intonation](src/components/Intonation.js)):** chỉ là giao diện, số liệu bịa ra từ chính câu (cùng câu → cùng kết quả), không phân tích giọng thật. Thay cho câu tiếng Anh tĩnh, **trước khi nói** câu hiện trên một dòng; câu dài hơn bề ngang thì chữ tự thu nhỏ cho vừa (từ 19 xuống tối thiểu 13, để từ cuối và mũi tên không bị cắt), vẫn quá thì cuộn ngang với **đường cao độ** vẽ phía trên (SVG, đường cong mượt plum 3px), từ nhấn mạnh (từ nội dung, không phải hư từ) in dispB màu `terra` kèm chấm terra trên đường; cuối câu có mũi tên ↗ (câu hỏi Có/Không, lên giọng) hoặc ↘ (xuống giọng). Chú thích đặt **trước** hình, ngay dưới video: viên nền `peach2` radius 10 gồm nhãn "CHÚ Ý" (sansSB 11.5 `plumMute`) + "● nhấn mạnh · ↗ cuối câu lên giọng", rồi mới tới đường cao độ. **Sau khi ghi âm**: nhịp "Đang so giọng của bạn với bản gốc…" (vòng xoay, 0,9s) rồi card phân tích (paper, viền plum 1.5): vòng điểm tổng 76px (màu theo điểm: ≥ 85 `ok`, ≥ 65 `apricot`, thấp hơn `bad`) + 3 thanh Phát âm / Ngữ điệu / Trôi chảy; mục "LÊN XUỐNG GIỌNG" vẽ chồng hai đường, bản gốc (plum liền) và của bạn (terra nét đứt), mỗi từ có vạch điểm cao 4 bên dưới; chạm một từ để chọn (nền `peach2`), mặc định chọn từ yếu nhất. Hộp nhận xét nền `peach2`: từ + điểm (viên thuốc màu theo điểm), nút "Nghe mẫu" (terra, đọc từ bằng TTS) và một câu gợi ý (ví dụ câu hỏi Có/Không phải lên giọng cuối câu, từ cần nhấn mạnh hơn). Không có micro thì có link "Xem bản phân tích mẫu" để vẫn xem được giao diện.
- **Không lặp câu:** mục loại Câu không hiện lại câu gốc dưới video (trang chi tiết) và ở mặt sau thẻ, vì câu đã là tiêu đề. "Gặp ở video khác" bỏ các câu trùng nội dung với câu chính hoặc trùng nhau.
- **Tiêu đề trang chi tiết từ:** dispB, `clamp(42, vw(12), 52)` khi ≤ 9 ký tự, dài hơn thì `clamp(30, vw(8.5), 38)`. Từ đơn (không có dấu cách) luôn nằm trên một dòng, line-height 1,35× để không cắt chân chữ (y, g, p), quá rộng thì tự thu nhỏ (`adjustsFontSizeToFit`, tối thiểu 0,6×); cụm từ / câu thì được xuống dòng, line-height 1,25×. Dòng phiên âm + nút nghe cách tiêu đề 20.
- **Gặp ở video khác** ([Contexts](src/components/Contexts.js)): mục trên trang chi tiết từ / cụm từ (không có ở câu), nằm giữa câu ví dụ và "Lịch ôn". `contextsOf` trong [data.js](src/lib/data.js) tìm từ trong phụ đề mọi video (tính cả dạng -s / -ed / -ing), bỏ câu chính. Tiêu đề dispSB 19 viết hoa + "Đã lưu n ngữ cảnh" bên phải. Dưới đó là **thước ngữ cảnh**: 4 ô phim nhỏ 14×18 (viền `line`), sáng `terra` theo số ngữ cảnh đã lưu (câu chính + câu lưu thêm), từ 4 trở lên thì cả 4 chuyển `ok`; câu gợi ý bên cạnh ngắn, một dòng ("Gặp ở 3–4 ngữ cảnh sẽ nhớ lâu hơn."). Thước chỉ là gợi ý: người học lưu **bao nhiêu ngữ cảnh cũng được**. Sau đó là hai nhóm, mỗi nhóm có nhãn nhỏ sansSB 12.5 viết hoa `plumMute`:
  - **Ngữ cảnh đã lưu:** tất cả câu người học tự lưu (`item.contexts`, theo thứ tự lưu), card viền liền. Mỗi hàng có 2 nút vuông 36 (radius 10) xếp dọc: ★ viền `terra` = **Đặt làm video chính** (câu này lên đầu trang và lên flashcard, câu chính cũ chuyển thành ngữ cảnh đã lưu đầu tiên — `setMainContext`); bookmark đặc nền `ok` = bỏ ngữ cảnh.
  - **Gợi ý:** tối đa **2** câu chưa lưu (ưu tiên video khác, mỗi video một câu trước), card viền **nét đứt**; nút vuông nền `peach2` viền `terra` icon `BookmarkPlus` để lưu, câu gợi ý kế tiếp tự lên thay. Hết câu để gợi ý thì nhóm này ẩn.
  Mỗi hàng: thumbnail 72×46 (nút play tròn plum mờ), dòng "Tên video · 00:38" (sansSB 12; `terra` nếu video khác, `plumMute` + "Cùng video này" nếu cùng video), câu tiếng Anh với từ được tô nền `peach` (sansB), câu tiếng Việt. Chạm hàng thì mở `Clip` của câu đó ngay dưới hàng và tự phát một lần; mỗi lúc chỉ mở một hàng. Chưa lưu thêm gì và không có gợi ý thì card có `mascotPeek` + "Chưa gặp “…” ở câu nào khác. Xem thêm video để gặp lại nhé."
- **Video chính:** câu chính của một mục (`sentence` / `videoId` / `time`) là câu flashcard dùng. Trên trang chi tiết, ngay trên `Clip` đầu trang có chip terra "★ VIDEO CHÍNH" (dispSB 13.5 cream, radius 7, cao 24). Đổi video chính bằng ★ ở "Ngữ cảnh đã lưu". Câu chính cũ vào đúng chỗ của câu vừa được chọn trong danh sách (thứ tự các hàng giữ nguyên).
  - **Hiệu ứng đổi** ([MainSwap](src/components/MainSwap.js), lớp phủ nằm trong nội dung cuộn của trang, không chặn chạm): chạy ngay khi bấm ★, không chờ. (1) Cất cánh: vài hạt `gold`/`apricot` bắn ra quanh nút ★; một ★ `C.gold` viền `plum` có quầng sáng vàng mờ bay theo đường cong lên giữa video chính, vừa xoay 2 vòng vừa phóng to, kéo theo 5 ★ nhỏ (`gold`/`apricot`/`peach`). (2) Đáp: video loé vàng, khung viền `gold` 4px, hai vòng sóng toả ra (`gold` rồi `terra`), 12 tia sáng và 10 ★ nhỏ văng ra; video và chip "★ VIDEO CHÍNH" nảy lên. (3) Cùng lúc ảnh video chính cũ thu nhỏ, hơi nghiêng, bay xuống thành thumbnail của hàng mà nó thế chỗ; hàng đó phủ nền `peach` rồi mờ dần, kèm toast. Tổng khoảng 1,3 giây. Trang chỉ tự cuộn lên khi video chính bị khuất quá nửa; khung video giữ nguyên chiều cao trong lúc đổi để trang không bị giật.
- **Lưu thêm ngữ cảnh khi tra từ** (thẻ tra từ ở trang xem video): nếu từ / cụm từ đã có trong Sổ từ nhưng được lưu từ **câu khác**, nút lưu đổi thành dòng nhỏ "Bạn đã lưu từ này ở câu khác." (`plumMute` 12.5) + nút "LƯU NGỮ CẢNH" (nền `peach2`, viền `terra` 1.5, đệm ngang 14, icon `BookmarkPlus` 18 cách chữ 8, chữ và icon màu `terra`). Bấm thì câu này được thêm vào `contexts` của mục đó (toast "Đã thêm ngữ cảnh thứ n cho “…”") và nút thành "ĐÃ LƯU NGỮ CẢNH ✓" (kiểu "Đã lưu ✓"); bấm lại chỉ bỏ ngữ cảnh đó. Ở đúng câu gốc thì vẫn là "Đã lưu ✓" như trước (bấm = bỏ lưu cả mục).
- **Tiến độ & mục tiêu mỗi ngày** ([ProgressStats](src/components/ProgressStats.js), [stats.js](src/lib/stats.js)): khối "Tiến độ" trên trang Cá nhân, ngay dưới phần tên. Không có biểu đồ tuần riêng: "7 ngày qua" trong khối này đã là hoạt động tuần. Store giữ `log` (mỗi ngày: số thẻ đã chấm `done`, số thẻ không bị Quên `right`; `finishSession` cộng vào) và `goalCards` (mặc định 20). Demo: tài khoản có sẵn 30 ngày lịch sử (`seedLog`).
  - **Mục tiêu hôm nay:** card có icon `Target` + tiêu đề dispSB 17 viết hoa, link "Đổi" (terra). Số đã ôn dispB 44 (`terra`, đạt thì `ok`) + "/ 20 thẻ", nút `Btn` nhỏ "Ôn ngay" khi chưa đạt. Thanh tiến độ cao 10 (nền `cream2`, phần đã làm `terra` / `ok`, `accessibilityRole="progressbar"`), dòng "Còn n thẻ nữa là đạt mục tiêu." hoặc "Đạt mục tiêu hôm nay rồi!…". Dưới đường kẻ là **7 ngày qua** (hôm nay ở cuối, ghi "Nay"): mỗi ngày một con dấu tròn 30 — đạt thì nền `ok` có dấu ✓, chưa đạt thì viền `line` ghi số thẻ, hôm nay viền `terra` 2px; kèm "7 ngày qua: đạt mục tiêu n/7 ngày".
  - **Ba ô số:** "Từ đã thuộc" (trên tổng số từ đã lưu), "Tỉ lệ nhớ" (phần trăm thẻ không bị Quên trong 30 ngày), "Thẻ đã ôn" (30 ngày). Mỗi ô là card nhỏ: số dispB 28 `terra`, nhãn sansSB 13, chú thích 11.5 `plumMute`.
  - **Độ thuộc từ:** thanh xếp chồng cao 14 chia theo 4 giai đoạn (màu như chấm giai đoạn ở Lịch ôn) + chú thích 2 cột có số. Số từ tính cả 116 từ cũ của tài khoản demo (`BASE_STAGES`) để khớp với "Từ đã lưu".
  - **Khảo sát** ([StartScreen](src/screens/StartScreen.js)): 4 bước Mục tiêu học · Trình độ · Chủ đề · **Thẻ mỗi ngày** (bước cuối chọn `goalCards`, cùng 4 lựa chọn với GoalPicker, nên con số này là con số ở Cá nhân / Kết quả / Cài đặt). Ở bước 1, khách (vào từ "Xem thử không cần tài khoản") có nút quay lại về màn chào mừng; tài khoản vừa đăng ký (lịch sử đã reset) thì không có nút này, để không bị đưa về màn chào mừng. "Đổi trình độ" ở Cá nhân mở `/start?only=level`: chỉ bước Trình độ, tiêu đề "Đổi trình độ" thay thanh tiến độ, nút "Lưu" quay về Cá nhân. **Bài kiểm tra trình độ:** chạm đáp án chỉ chọn nó (viền terra 2.5 + nền peach2, `radio`); hàng nút dưới đáy "‹ Câu trước" (viền, từ câu 2) + "Tiếp" / "Xem kết quả" (terra, tắt khi chưa chọn), nên sửa được câu trước.
- **Chọn mục tiêu** ([GoalPicker](src/components/GoalPicker.js)): hộp thoại giữa màn (giống chọn giờ nhắc ôn), 4 lựa chọn radio 10 · 20 · 30 · 50 thẻ / ngày (Nhẹ nhàng · Vừa phải · Chăm chỉ · Tăng tốc). Mở từ "Đổi" ở Cá nhân hoặc hàng "Mục tiêu mỗi ngày" đầu mục Ôn tập trong Cài đặt. **Chọn giờ nhắc ôn** (Cài đặt) cùng kiểu hộp thoại: hàng `FilterChip` giờ gợi ý 07:00 · 12:00 · 19:30 · 21:00 (một chạm là chọn), bên dưới là hai cột tăng/giảm giờ và phút (bước 5 phút) để chỉnh giờ khác, rồi nút "Xong". Màn kết quả ôn có thêm dòng "Mục tiêu hôm nay: a/b thẻ" (`terra`) hoặc "Đạt mục tiêu hôm nay: a/b thẻ" (`ok`).
- **Chuông `NotifBell`:** chấm cam khi còn thông báo chưa đọc. `active` (trên trang Thông báo) = không nền, thân chuông tô cam + nét mực dày hơn, nảy như icon tab rồi lắc chuông ±16°.
- **Chúc mừng chuỗi ngày** ([StreakCelebration](src/components/StreakCelebration.js)): màn phủ toàn màn hình nền cream, `Perf` ở trên. Lần mở app đầu tiên mỗi ngày (đã đăng nhập + xong khảo sát) tự hiện; chạm chip "🔥 n ngày" ở Trang chủ để xem lại. Thứ tự: nhãn "ĐIỂM DANH HÔM NAY" → `mascotCheer` + `Spark` → số chuỗi dispB rất lớn (terra) + "NGÀY / LIÊN TIẾP" → dải phim 7 ô (7 ngày gần nhất, ngày đã giữ chuỗi = nền peach2 + dấu ✓ tròn terra, ngày chưa = vòng đứt nét màu line) → con dấu "+1 HÔM NAY" đóng lên ô hôm nay → lời chúc + `Ribbon` "TIẾP TỤC HỌC". Chạm bất kỳ đâu hoặc bấm Back trên Android cũng đóng, không phải chờ hết hiệu ứng.
- **Khám phá video** ([ExploreScreen](src/screens/ExploreScreen.js), tab Video): danh sách kiểu YouTube, mọi video cùng một cỡ to. Mỗi video là một card riêng (nền `paper`, viền plum 1.5, radius 14, cắt góc) để ảnh và chữ của nó dính thành một khối, tách hẳn với video kế bên. Trong card, phần trên là một dải phim: nền plum (đệm dọc 17, ngang 7) với `Holes` ở mép trên và dưới, ảnh 16:9 bo 3 nằm giữa; `Dur` góc dưới phải; video đã xem dở có thanh tiến độ cao 4 ở đáy ảnh (nền cream 45%, phần đã xem `terra`). Phần chữ (đệm 14 ngang, 12 trên, 14 dưới): avatar tròn 40 nền `peach` với icon chủ đề (`TOPIC_ICON`), tiêu đề dispSB 20 (tối đa 2 dòng), dòng phụ là hai tag: chủ đề (chip viền `terra` 1.2, chữ sansSB 12.5 `terra`, nền trong) + chip cấp độ "A2 · Sơ cấp" (nền `peach`, dispSB 12.5 plum, cao 22, radius 5; tên cấp độ demo theo `LEVEL_NAME`: Mới bắt đầu, Sơ cấp, Trung cấp, Trên trung cấp, Nâng cao) + "Còn 01:09" nếu đã xem dở, mô tả 2 dòng (plum2). Các card cách nhau 16.
- **Hướng dẫn** ([GuideScreen](src/screens/GuideScreen.js), route `Guide`, path `/guide`): mở từ nút "?" trên header của mọi tab và từ hàng "Hướng dẫn sử dụng" (icon `CircleHelp`) trong nhóm Cài đặt / Đăng xuất ở Cá nhân. Header có `BackBtn`, tiêu đề "HƯỚNG DẪN" (dispB như Thông báo) + "Mỗi phần ứng với một tab ở thanh dưới cùng.", rồi khối giới thiệu nền `peach2` (mascotCheer 60 + "Học tiếng Anh qua phim" dispSB 19 + một câu tóm tắt). Sau đó mỗi tab một card chuẩn (paper, viền plum 1.5, radius 14), cùng thứ tự và icon vẽ tay với thanh tab (trong vòng `peach` 40): tên tab dispSB 20, các bước đánh số (vòng terra 20, số cream) chữ 14.5 / 21, link "Thử ngay ›" (sansSB 14 terra) mở tab đó. Bố cục hai cột: icon tab và các vòng số nằm giữa một cột rộng 40; tên tab, chữ các bước và "Thử ngay" cùng bắt đầu ở một mép trái (cách 50). Bấm "?" ở trang nào cũng mở từ đầu trang Hướng dẫn. Sổ từ, Flashcard, Cá nhân có `TChip` "Cần đăng nhập" khi là khách. Nội dung nằm trong `SECTIONS` của GuideScreen; thêm tính năng mới thì thêm bước ở đây.
- **Video đã xem** ([HistoryScreen](src/screens/HistoryScreen.js), route `History`, path `/history`): lịch sử xem kiểu YouTube. Vào từ viên "Đã xem" (icon vẽ tay "Video đã xem" `PROFILE_ICON.watched` 20 ở dạng xám mờ như tab chưa chọn, viền plum 1.5, cao 34, bo tròn) cạnh tiêu đề "Khám phá video", và hàng "Video đã xem · n video" ở Cá nhân. Dữ liệu: `watched` trong store (videoId → lúc xem gần nhất), `setProgress` tự cập nhật; có lịch sử demo `seedWatched`. Trang: header có nút quay lại, tiêu đề "ĐÃ XEM" (dispB như Thông báo) + "6 video · 11 từ đã lưu từ các video này", tab dải phim **Gần đây** / **Lưu nhiều từ**. Gần đây: nhóm Hôm nay / Hôm qua / Tuần này / Trước đó (dispSB 20), mỗi hàng là card paper viền plum radius 14 đệm 8: ảnh nhỏ trong dải phim plum rộng 124 (lỗ phim trên dưới, `Dur small`, thanh đã xem cao 3 `terra` ở đáy ảnh; mục demo không có vị trí xem thì coi như xem hết), tiêu đề dispSB 17 (2 dòng), "Nhà hàng · 3 giờ trước" (12.5 plumMute), chip "3 từ đã lưu" với bookmark vẽ tay `PROFILE_ICON.saved` 14 (nền `peach2`, chữ terra, icon đủ màu; chưa lưu thì nền `cream2` chữ plumMute, icon xám mờ), nút ✕ góc phải để xoá khỏi lịch sử. Lưu nhiều từ: xếp giảm dần theo số từ lưu từ video đó (gồm câu chính và ngữ cảnh thêm), bằng nhau thì video xem gần hơn lên trước; bên trái là hạng dispB 28 (top 3 màu `terra`, còn lại plum2), dưới chip có thanh cao 6 so số từ với video đứng đầu (top 3 `terra`, còn lại plum2). Rỗng: linh vật ló + "Chưa xem video nào".
- **Phiên âm:** mọi từ trong phụ đề đều có phiên âm (`ipaOf` trong data.js, bảng bù ở [ipa.js](src/lib/ipa.js)); thẻ cụm từ cũng hiện. Thêm video mới thì thêm phiên âm của từ mới vào bảng.
- **Popover tra từ:** card viền plum radius 14 + `shadowFloat` + mũi tên xoay 45°. Rộng cố định 184 (`POP_W`); riêng card cụm từ, nếu cụm dài tới mức phải xuống dòng thì card giãn rộng ra cho cụm nằm trên một dòng (tối đa bằng bề ngang vùng phụ đề trừ 8 mỗi bên, quá nữa mới xuống dòng). Mũi tên vẫn chỉ vào cụm đã chạm.
- **Bottom sheet:** nền cream, góc trên 24–28, `shadowSheet`. **Modal:** backdrop `rgba(30,15,21,.45)`, hộp cream radius 20 max 360, `shadowFloat`.
- **Vùng video** ([WatchScreen](src/screens/WatchScreen.js)): video 16:9 tràn sát hai mép màn hình, không bo góc. Phía trên video có một dải plum cao 19 với `Holes`, phía dưới là thanh điều khiển plum một hàng: nút phát, giờ, thanh tua, tổng thời lượng, nút cài đặt (bánh răng), nút toàn màn hình (Maximize / Minimize). Mép dưới thanh có `Holes`, nên video nằm gọn giữa hai hàng lỗ như một khung phim. Icon và chữ điều khiển màu kem; nút icon 30×30, radius 7; khi menu đang mở, nút bánh răng có nền cream và icon plum. Khi player chưa sẵn sàng hoặc đang buffering, giữa hình là vòng xoay cream (như `Clip`). Player báo lỗi, hoặc 15 giây vẫn chưa sẵn sàng (mất mạng), thì phủ lớp plum 82% với `mascotPeek` 64 + "Không tải được video" (dispSB 17 cream) + nút terra "Thử lại" (tải lại player). Card tra từ khi mất mạng ghi "Mất kết nối mạng nên chưa tra được từ này." kèm nút terra "Thử lại", khác với "Chưa tìm thấy nghĩa"; lỗi mạng không được lưu đệm.
- **Toàn màn hình:** nền đen, video 16:9 nằm giữa, thanh điều khiển plum ở đáy. Không có dải `Holes` ở trên và dưới. Phụ đề của app hiện giữa đáy video, chữ kem trên nền `rgba(30,15,21,.72)`; ẩn khi đang quảng cáo. Menu cài đặt mở ngược lên trên thanh điều khiển. Trên điện thoại, màn hình được xoay ngang thật bằng `expo-screen-orientation` (app khóa dọc ở mọi chỗ khác) và cờ `immersive` ([immersive.js](src/lib/immersive.js)) ẩn thanh tab, thanh trạng thái và phần đệm vùng an toàn phía trên; nút Back của Android sẽ thoát toàn màn hình. Trên web dùng Fullscreen API; trình duyệt nào từ chối thì khung phủ kín cửa sổ.
- **Phân tích câu** ([AnalysisSheet](src/components/AnalysisSheet.js), dữ liệu ở [analysis.js](src/lib/analysis.js)): nút ribbon "PHÂN TÍCH CÂU" dưới danh sách phụ đề mở một bottom sheet. Mở sheet là **dừng video** (đóng thì phát tiếp nếu trước đó đang phát). Sheet chỉ lên tới **nửa video**: nửa trên video vẫn hiện để biết đang xem gì. Chữ nhỏ, gọn.
  - **Đầu sheet:** thanh kéo; icon `Clapperboard` 18 + "PHÂN TÍCH CÂU" dispSB 18, `CloseBtn` 40 ở góc phải. Đóng bằng nút này, phím Back Android, hoặc kéo xuống.
  - **Kéo để đóng:** khi nội dung đang ở đầu, kéo xuống ở bất kỳ đâu trên sheet thì sheet đi theo tay. Thả tay: vuốt nhanh xuống thì đóng luôn (trượt nốt xuống theo đà); kéo chậm thì chỉ đóng khi đã kéo quá nửa chiều cao sheet, chưa tới nửa thì bật lên lại (spring). Nội dung đang cuộn dở thì kéo xuống sẽ cuộn nội dung về đầu trước, phần kéo dư mới kéo sheet (trong cùng một lần kéo). Trên điện thoại, nội dung không dùng ScrollView của hệ thống (Android giữ mất cử chỉ kéo) mà do chính sheet cuộn: kéo để cuộn, thả có quán tính. Trên web vẫn là ScrollView (cuộn bằng con lăn).
  - **Card câu** (nền `peach2`, radius 12): câu EN sansSB 16 chia theo cụm, mỗi cụm có gạch dưới dày 2 (như phụ đề) theo màu thành phần. Bên dưới là bản dịch VI 13.5 `plum2`. Không có nút nghe ở đây (nghe nằm trong thẻ Phát âm).
  - **Chú thích màu** ngay dưới card câu, trình bày giống dòng chú thích dưới tiêu đề video: vạch 16×3 + tên (12, `plumMute`), xếp hàng ngang, xuống dòng khi hết chỗ. Chỉ hiện các thành phần có trong câu, luôn theo thứ tự cố định.
  - **Một hệ thống màu cho cả app** (không đặt nhãn riêng cho từng câu):
    - *Lớp "điểm học"* — gạch chân phụ đề, 3 loại: Ngữ pháp `TAG.gram` xanh dương, Từ vựng `TAG.vocab` vàng mù tạt (một từ), Cụm từ `TAG.phrase` xanh lá (nhiều từ). Trong sheet: thẻ **Ngữ pháp** gạch chân tiêu đề bằng `TAG.gram` (số thứ tự cũng màu này); thẻ **Từ vựng** gạch chân mỗi mục bằng `TAG.vocab` nếu là một từ, `TAG.phrase` nếu là cụm.
    - *Lớp "thành phần câu"* — 7 thành phần cố định (`PARTS` trong analysis.js, màu `ROLE`, không trùng màu `TAG`): Chủ ngữ đỏ gạch, Động từ (gồm trợ động từ, modal) xanh mòng két, Tân ngữ hồng, Bổ ngữ · tính từ nâu, Trạng ngữ · trạng từ tím, Liên từ xám xanh, Thán từ xám ấm. Từ để hỏi lấy màu theo vai trò trong câu (What → tân ngữ, how → trạng ngữ).
    - *Loại* của một cụm cũng lấy từ danh sách cố định `KINDS` (Danh từ, Đại từ, Động từ, Tính từ, Trạng từ, Liên từ, Thán từ, Từ để hỏi, Cụm danh từ, Cụm động từ, Cụm tính từ, Cụm giới từ, Cụm từ để hỏi, Câu cố định); loại của mục trong thẻ Từ vựng: một từ ghi loại từ (`WORD_CLASSES`: Danh từ, Đại từ, Động từ, Tính từ, Trạng từ, Liên từ, Thán từ), nhiều từ ghi `PHRASE_KINDS` (Cụm động từ, Kết hợp từ, Cụm cố định, Mẫu câu, Danh từ ghép).
  - **Tab dải phim** (như trang Đã xem, chữ dispSB 14.5): Từng cụm · Ngữ pháp · Từ vựng · Phát âm. Đổi tab thì nội dung về đầu. Nhãn mục: sansSB 11.5 UPPERCASE `plumMute`.
  - **Từng cụm:**
    - Bảng dịch (paper, viền `line`): "Dịch sát nghĩa" (dịch đủ câu, bám trật tự tiếng Anh) và "Dịch tự nhiên" (sansSB). Không có dịch theo hàm ý.
    - "ĐỌC THEO CỤM": mỗi cụm một ô nền nhạt theo màu, vạch 4px bên trái; bên trái là EN sansB 15 + nghĩa VI 13.5, **bên phải** (cột rộng 126, căn phải) là tên thành phần (sansB 12, `ROLE_INK`) và loại (11.5, `plumMute`).
    - "SƠ ĐỒ CÂU": cây trong hộp paper. Gốc nền plum chữ kem ("CÂU" + loại câu); nhóm có viền và nền nhạt theo thành phần của cả nhóm (mệnh đề: nền `cream2` viền `plum2`), tên thành phần + chữ; lá có viền và nền nhạt theo màu thành phần, chữ EN sansB 13.5 + tên thành phần 11 (`ROLE_INK`). Đường nối 1.5 `plumMute` mờ. Cây rộng quá thì thu nhỏ tới 85%, quá nữa thì cuộn ngang và hiện dòng "← vuốt ngang để xem hết →".
  - **Ngữ pháp:** mỗi điểm ngữ pháp là một card riêng (paper, viền `line`, radius 14), có số thứ tự nền `TAG.gram` khi câu có từ 2 điểm. Nội dung giải thích **ngữ pháp chung** (không chỉ riêng câu này): công thức tiêu đề sansB 15.5 gạch chân dày 2 `TAG.gram`, tên Anh · Việt (cách gạch chân 6), "Ý nghĩa:", giải thích, hộp công thức nền `cream2` có các phần tô màu thành phần, "ÁP DỤNG TRONG CÂU" (các mảnh của câu nối bằng +, mỗi mảnh có ghi chú), "VÍ DỤ KHÁC" (chạm để nghe), "LỖI HAY GẶP" (dòng sai nền `bad100` gạch ngang → dòng đúng nền `ok100` → lý do). Thư viện ngữ pháp `GR` dùng lại cho nhiều câu.
  - **Từ vựng:** từ đơn và cụm (cụm động từ, kết hợp từ, cụm cố định, mẫu câu, danh từ ghép), tách khỏi ngữ pháp. Mỗi mục một card: nút nghe tròn `peach2` (icon cùng màu gạch chân), chữ sansB 15.5 gạch chân dày 2 `TAG.vocab` (một từ) hoặc `TAG.phrase` (cụm), chip loại (nền `cream2`), nghĩa sansSB 14 terra, ghi chú, một ví dụ chạm để nghe.
  - **Phát âm:**
    - Hộp "Nghe câu": nút play tròn terra 44 và chọn tốc độ x1 · x0.75 · x0.5 (chip đang chọn nền plum chữ kem). Tốc độ áp dụng cho cả chip nối âm.
    - "NGỮ ĐIỆU": dùng lại `IntonationGuide` của bước Nhại theo (đường cao độ, chấm nhấn, ↗/↘).
    - "NỐI ÂM": chip `peach2` như `Can‿I`, chạm để nghe. "ĐỌC THẾ NÀO": chữ viết + phiên âm terra + ghi chú. Hộp mẹo có icon `Lightbulb`.
  - **Lưu:** ribbon cao 46, chữ 18: "Lưu cấu trúc" khi câu có điểm ngữ pháp, còn lại là "Lưu câu".
  - **Dữ liệu demo:** viết tay đầy đủ cho 23 câu của video "Gọi món ở nhà hàng". Câu ở video khác được phân tích sơ bộ: tách cụm theo từ để hỏi / trợ động từ / chủ ngữ / vị ngữ, chỉ có dịch tự nhiên, ngữ pháp lấy từ `grammar` của câu nếu có, từ vựng / cụm từ từ `TAGS`.
- **Script toàn màn hình** ([ScriptWheel](src/components/ScriptWheel.js)): chỉ có khi xem ngang. Nút `ScrollText` trên thanh điều khiển, đứng trước bánh răng, bật hoặc tắt một cột bên phải. Khi cột đang mở, nút có nền cream và icon plum.
  - **Kích thước:** cột rộng `clamp(230, 34% chiều ngang, 360)`, cao từ đỉnh màn hình xuống tới thanh điều khiển. Nền `rgba(30,15,21,.86)`, viền trái plum 1.5. Video thu lại cho vừa phần bên trái và nằm giữa phần đó.
  - **Đầu cột:** chữ "SCRIPT" (dispSB 16, kem), số thứ tự câu đang phát "7/23", `CloseBtn` 30 (viền kem).
  - **Bánh xe:** dòng cao cố định 84, hoặc 62 khi không hiện tiếng Việt. Mỗi dòng có giờ (11), câu EN sansSB 15 tối đa 2 dòng, câu VI 12 một dòng, chữ căn giữa. Dòng ở tâm to và rõ nhất. Càng xa tâm thì dòng càng nhỏ (tới 0.7) và mờ (tới 0.12) trong khoảng 2 dòng.
  - **Câu đang phát:** đánh dấu giống danh sách dọc. Có mũi tên ▶ apricot bên trái, cả dòng có dải nền `rgba(253,163,99,.16)` radius 10, giờ và câu EN màu apricot.
  - **Lướt không phải là chọn:** bánh xe tự chạy theo câu đang phát. Khi người dùng lướt (ngón tay, con lăn chuột), dòng ở tâm chỉ phóng to để đọc, không đổi câu đang phát. Từ lúc đã lướt, bánh xe **thôi tự chạy theo** dù video sang câu mới, kể cả khi lướt về đúng câu đang phát. Trên web, cuộn xong bánh xe hít vào dòng gần nhất.
  - **Chạm để chọn:** chạm một dòng mới tua tới câu đó. Câu đó thành câu đang phát và bánh xe lại chạy theo video.
  - **Quay về:** khi bánh xe đã thôi chạy theo, chip terra "Câu đang phát" (`LocateFixed`) nổi ở đáy cột. Chạm để cuộn về câu đang phát và bật lại chế độ chạy theo.
  - Không có chức năng lặp câu.
- **Menu cài đặt video** (bánh răng): card paper, viền plum 1.5, radius 12, `shadowFloat`, rộng 236, thả ngay dưới thanh điều khiển và canh theo mép phải. Có 2 cấp. Cấp 1 có tiêu đề nhỏ in hoa màu plumMute "Cài đặt video" và các dòng: icon `Gauge` "Tốc độ phát", icon `Captions` "Phụ đề", và icon `Underline` "Gạch chân màu" (chỉ hiện khi video có nhãn). Dòng "Gạch chân màu" là công tắc: chạm vào thì đổi Bật/Tắt ngay, không có ›; mỗi dòng hiện giá trị hiện tại bằng sansSB màu terra, kèm ›. Chạm vào một dòng sẽ mở cấp 2: dòng đầu có ‹ để quay lại kèm tên mục, ngăn cách bằng viền `C.line`, bên dưới là danh sách lựa chọn. Mỗi dòng cao 40; dòng đang chọn có nền peach2, chữ terra đậm và dấu ✓. Chọn xong thì menu đóng; chạm ra ngoài cũng đóng. Chế độ phụ đề chọn ở đây được lưu vào `settings` (`showEn` / `showVi`, cùng công tắc với Cài đặt), video sau mở đúng chế độ đó. Muốn thêm cài đặt video mới thì thêm một dòng ở cấp 1, đừng thêm nút lên thanh. Cuối cấp 1, ngăn bằng vạch `C.line`, là dòng nguồn "Nguồn: <kênh> · YouTube" (icon `ExternalLink` 16, chữ 13 plumMute), chạm thì mở video gốc trên YouTube; dòng này không còn nằm dưới danh sách phụ đề. Trên máy thấp (cửa sổ cao < 740), ribbon tên video cao 40 chữ 17 thay vì 54 / 22, để danh sách phụ đề còn nhiều dòng hơn.
- **Thanh "Phân tích câu":** có vạch `line` 1px phía trên và danh sách phụ đề chừa 24 ở cuối, để câu cuối không dính vào nút.
- **Thanh đầu trang xem video:** chỉ có logo và nút kính lúp (`SearchIcon` 28: xám mờ khi ô tìm đóng, đủ màu khi mở; kính lúp trong ô tìm cỡ 18, luôn đủ màu) ở góc phải; không có nút lưu / Sổ từ. Lưu câu có hai chỗ: nút bookmark tròn 28 (paper, viền plum 1.5) dưới mốc giờ của **dòng đang phát** (lưu đúng dòng đó dù video đã chạy sang câu khác), và nút vuông cạnh "Phân tích câu". Lưu xong có toast "Đã lưu câu: “…”" (cắt ở ~48 ký tự). Kính lúp mở ô "Tìm trong phụ đề…" (viền plum, nền paper, cao 40) ngay dưới dải tên video; danh sách chỉ còn các câu khớp. Kết quả chạm được như danh sách thường, kể cả khi bàn phím đang mở: chạm cụm có gạch chân thì mở card từ vựng; chạm dòng thì tua tới câu đó, **đóng ô tìm**, hiện lại toàn bộ phụ đề cuộn tới đúng câu đó và video chạy tiếp từ đó.
- **Gạch chân màu trên phụ đề** (`TaggedWords` trong WatchScreen): các cụm trong câu tiếng Anh có vạch màu dày 2 bên dưới, theo token `TAG` trong theme.js, chia theo **thứ cần học** (không theo loại từ): `gram` xanh dương = ngữ pháp (cấu trúc, mẫu có chỗ trống), `vocab` vàng mù tạt = từ vựng (một từ, mọi loại từ), `phrase` xanh lá = cụm từ (nhiều từ: kết hợp từ, cụm động từ, câu cố định). Loại từ (danh từ, tính từ…) không có màu riêng mà hiện thành chip trong card. Vạch chạy liền dưới cả cụm, giữa hai cụm có khoảng hở. Dùng cho cả danh sách phụ đề (nền cream) lẫn phụ đề toàn màn hình (nền tối), nên các màu là tông vừa, đọc được trên cả hai nền. Mỗi loại có **kiểu nét riêng** (component `TagLine`) để không chỉ dựa vào màu: ngữ pháp nét liền 2.5, từ vựng nét chấm (chấm 3×2.5 cách 2), cụm từ nét đôi (hai vạch 1.5 cách 1); ô chữ chừa `paddingBottom: 4` cho nét. Phía trên danh sách phụ đề có dòng chú thích: mẫu nét rộng 16 kèm tên loại (12, plumMute); chip loại trong card cũng dùng mẫu nét này. Ở câu có nhãn, chạm vào bất kỳ từ nào trong một cụm gạch chân sẽ tô nền apricot cho cả cụm và mở card của cụm đó (cùng kiểu với card tra từ); chạm từ **không** có gạch chân thì tra nghĩa từ đó như ở video chưa có nhãn, nên mọi từ trên mọi video đều tra được. Muốn tua tới câu thì chạm vào phần trống của dòng hoặc mốc thời gian. Card gồm: cụm từ (dispB), nút nghe, (cách 10) một hàng chip thẳng nhau: chip nền peach2 có vạch màu và tên loại, chip loại từ nền peach (khi là một từ), nghĩa tiếng Việt (sansSB 19, cách hàng chip 8), ghi chú cách dùng (12.5, plumMute), nút "Lưu cụm từ" (hoặc "Lưu từ" nếu chỉ có một từ). Phản hồi phải tức thì: cụm được tô apricot ngay khi ngón tay chạm xuống (trước khi card kịp hiện); khi tra từ online thì card vẫn mở ngay và hiện **skeleton** (các thanh `C.cream2` nhấp nháy theo hình IPA / loại từ / nghĩa / nút lưu) thay vì chữ "Đang tra từ…". Đóng card không cuộn danh sách. Card tra từ / cụm từ luôn có nút đóng `CloseBtn` 28 ở góc trên phải, lòi ra ngoài viền card 12px. Ở chế độ toàn màn hình, phụ đề trên video cũng chạm được y như danh sách (cụm có gạch chân, hoặc từng từ với video chưa có nhãn); card hiện ngay trên video, video luôn tạm dừng khi card mở (kèm nhãn "Đã tạm dừng để tra từ") và phát tiếp khi đóng. Dữ liệu nhãn nằm ở `TAGS` trong videos.js, mỗi nhãn là `[cụm từ đúng như trong câu, loại, nghĩa tiếng Việt, ghi chú | null, loại từ (khi là một từ)]`; hiện mới có cho video "Gọi món ở nhà hàng" làm demo. Không dùng màu `TAG` vào việc khác.
- **Không dùng UI của YouTube:** mọi điều khiển là của app. Khung YouTube được cắt bớt trên/dưới (che tiêu đề và logo) và tắt phụ đề của YouTube. Một lớp `Pressable` phủ lên để chặn mọi chạm vào YouTube. Trước lần phát đầu, ảnh bìa của app che màn chờ của YouTube. Ngoại lệ: khi YouTube chạy quảng cáo, bỏ cắt khung và cho chạm xuyên qua để bấm được "Bỏ qua".

---

## 11. Chuyển động

- **Nhấn:** `Press` → scale 0.95 + opacity 0.85 (tức thì). Option lớn: scale 0.99.
- **Xuất hiện:** `Pop` — 160ms, opacity 0→1, translateY 6→0, scale 0.97→1.
- **Chuyển tab:** màn hình mới mờ dần vào và trượt 24px từ phía của tab (tab bên phải → trượt từ phải), màn hình cũ mờ ra phía ngược lại; 220ms, ease-out cubic (`tabTransition` trong `navigation.js`).
- **Tab bar:** icon nảy khi active (0.82 → 1.04 → 0.98 → 1, ~320ms), bóp 0.72 khi nhấn; icon active phóng 1.1.
- **ChunkyBtn:** cạnh dưới 3–4px, lún xuống 1px khi nhấn.
- **Lắc chuông:** sau cú nảy, xoay quanh đỉnh chuông −16° → 14° → −10° → 6° → −2° → 0 (~520ms).
- **Đóng dấu streak:** dải phim trượt lên (260ms) → con dấu tròn terra xoay −14° rơi xuống, scale 2.6 → 1 (230ms, ease-in) → lúc chạm: dải phim giật xuống ~5px, ô hôm nay chuyển peach2, số chuỗi lăn từ n−1 lên n (320ms, ease-out back), confetti 22 mảnh (terra/apricot/peach/plum) bắn ra từ con dấu rồi rơi theo trọng lực (1.1s), lời chúc mờ dần vào.
- **Gợn chưa đọc (`PulseDot`):** vòng terra phóng 1 → 3.2×, mờ 0.7 → 0 trong 1.1s, nghỉ 1.3s rồi lặp; chấm giữa nhún nhẹ.
- Luôn `useNativeDriver: true`. Thời lượng ngắn (100–300ms); không dùng animation lặp vô hạn, trừ loading và `PulseDot` (có nhịp nghỉ, chỉ trên mục chưa đọc).

---

## 12. Ngôn ngữ & nội dung

- **Tiếng Việt là ngôn ngữ gốc.** Mọi chuỗi UI đi qua `t("Câu tiếng Việt {biến}", { biến })`; câu tiếng Việt chính là key, thêm bản dịch vào `EN` trong [src/lib/i18n.js](src/lib/i18n.js). Component phải re-render theo store (`useStore()`) để đổi ngôn ngữ.
- Giọng: thân thiện, ngắn, khích lệ, xưng "bạn", hay kết bằng "nhé" ("Thử từ khoá khác hoặc đổi thể loại nhé."). Tiêu đề kiểu khẩu hiệu ("Đến giờ ôn rồi.").
- Nút: động từ ngắn — "Ôn ngay", "Tiếp tục", "Xem thử", "Lưu từ".
- Chuỗi xuống dòng có chủ đích dùng `\n` ngay trong key ("Thẻ cần ôn\nhôm nay").

---

## 13. Accessibility

- Nút chỉ có icon phải có `accessibilityLabel` (qua `t()`).
- Dùng `accessibilityRole` đúng: `tab`/`tablist`, `radio`/`radiogroup`, `switch`, `progressbar` (+ `accessibilityValue`), `alert` cho toast.
- Vùng chạm thực ≥ 44×44: nút nhỏ hơn (nút điều khiển video 28–30, nút nghe 30, ✕ trong ô nhập) giữ kích thước nhìn thấy nhưng thêm `hitSlop` cho đủ 44. Thanh tua video có dải chạm cao 44 (`marginVertical: -10`).
- `Press` (và mọi thứ dựng trên nó: `Btn`, `Ribbon`, `IconBtn`) mặc định `accessibilityRole="button"` khi có `onPress` (chỉ trên iOS/Android: trên web role này sinh thẻ `<button>` thật, và Press nằm trong Press sẽ thành `<button>` lồng nhau), và tự thêm `disabled` vào `accessibilityState`; truyền role khác khi cần (`radio`, `tab`, `switch`, `link`…).
- Nút và chip dùng `minHeight` thay cho `height` (`Btn` 50, `TChip` 24) để chữ không bị cắt khi người dùng phóng to cỡ chữ hệ thống.
- Chuyển động: `useReducedMotion()` (ui.js) trả `true` khi người dùng bật "giảm chuyển động"; khi đó bỏ confetti và hiện ngay trạng thái cuối (vd. màn chúc mừng chuỗi ngày).
- Không truyền màu chỉ qua màu: đúng/sai có thêm icon ✓/✗ và chữ.
- Tuân theo bảng tương phản §2.4.

---

## 14. Nên / Không nên

**Nên**
- Import màu từ `C`, font qua `f=` của `<T>`, ảnh từ `IMG` + `RATIO`.
- Dùng `Btn`/`Ribbon`/`Film`/`Ticket`/`TChip`… trước khi tự dựng.
- Đặt style trong `const s = StyleSheet.create({...})` cuối file; inline cho giá trị động/một lần.
- Thử ở bề rộng 375 và 430, cả iOS (dấu tiếng Việt) lẫn web.

**Không nên**
- Hex mới tuỳ tiện, `#fff`/`#000` cho nền/chữ/icon UI (icon trên nền `ok`/`bad`/tối dùng `C.paper` hoặc `C.cream`), màu xanh dương, gradient.
- `fontWeight`, `<Text>` trần, font hệ thống.
- Đổ bóng lên card thường (card dùng viền, không bóng).
- Viền xám/1px cho card; radius lẻ ngoài thang §5.
- Chuỗi hiển thị không qua `t()`.
- Dùng motif rạp phim dày đặc trên một màn — 1–2 điểm nhấn là đủ.

---

## 15. Checklist cho màn hình mới

1. Có `Header` (hoặc `SubBar` cho màn con) và nền cream.
2. Nội dung trong `Body` (gutter 16) hoặc layout tương đương.
3. Một tiêu đề dispB rõ ràng; một CTA chính màu terra (`Btn` hoặc `Ribbon`).
4. Card = paper + viền plum 1.5 + radius 14.
5. Có trạng thái rỗng (mascotPeek) và trạng thái khách (`LoginPrompt`) nếu cần đăng nhập.
6. Mọi chuỗi qua `t()` + bản EN trong `i18n.js`.
7. Đăng ký route trong `navigation.js` và path trong `lib/nav.js` (`go("/duong-dan")`).
8. Label/role accessibility cho phần tử tương tác.
9. Kiểm tra bằng `npm run web` ở 430px.
