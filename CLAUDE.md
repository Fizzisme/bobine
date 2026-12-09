# Bobine (bobine-mobile)

App học tiếng Anh qua phim cho người Việt: xem video YouTube có phụ đề EN/VI, chạm từ để tra nghĩa, lưu vào Sổ từ, ôn bằng Flashcard.
Expo + React Native (JS, không TypeScript), chạy iOS/Android/web. Port từ bản web `bobine-web` (Next.js) — comment nhắc tên class CSS gốc.

## Lệnh

- `npm install` — cài dependencies
- `npm run web` — chạy bản web ở http://localhost:8081 (app nằm trong cột 430px)
- `npm run ios` / `npm run android`
- Không có test / lint.

## Cấu trúc

- `App.js` — load font, `StoreProvider`, khung 430px trên web, toast toàn cục.
- `src/theme.js` — design token: màu `C`, font `F`, bóng, ảnh `IMG` + tỉ lệ `RATIO`.
- `src/components/ui.js` — component dùng chung (`T`, `Press`, `Btn`, `Ribbon`, `Film`, `Ticket`, `Header`…). `icons.js` — icon SVG vẽ tay.
- `src/navigation.js` — Root stack (Auth, Start, Tabs, WordDetail, Player — video mở chồng lên trang từ, Result, Settings) + 5 tab (Home, Video, Sổ từ, Flashcard, Profile).
- `src/lib/nav.js` — `useGo()` nhận path kiểu web (`go("/watch/<id>?t=12")`) và map sang route. Thêm màn hình mới phải thêm path ở đây.
- `src/lib/store.js` — một React Context duy nhất (`useStore()`), lưu AsyncStorage.
- `src/lib/db.js`, `auth.js` — DB giả phía client (mật khẩu plain text, chỉ demo).
- `src/lib/i18n.js` — `t("câu tiếng Việt")`; câu tiếng Việt là key, bảng `EN` là bản dịch.
- `src/lib/videos.js`, `data.js` — dữ liệu video/phụ đề/từ vựng viết cứng.

## Giao diện — BẮT BUỘC

**Trước khi viết hoặc sửa bất kỳ UI nào, đọc [DESIGN.md](DESIGN.md)** — design system đầy đủ (màu, font, spacing, motif rạp phim, linh vật, pattern, giọng văn).
Tóm tắt không được vi phạm:

- Nền `C.cream`, card `C.paper` + viền `1.5px C.plum` + radius 14; CTA màu `C.terra`.
- Chữ luôn dùng `<T f="…">` (không `<Text>`, không `fontWeight`); toàn app dùng Nunito: tiêu đề `dispB`/`dispSB` (900/800), body `sans*` (400–700).
- Không hex mới tuỳ tiện — dùng `C.*`; thêm token thì thêm vào `theme.js` và cập nhật `DESIGN.md`.
- Mọi chuỗi hiển thị qua `t()` và thêm bản EN vào `i18n.js`.
- Ưu tiên component có sẵn trong `ui.js`.

Skill dự án `bobine-design` (`.claude/skills/bobine-design/`) gói quy trình này — dùng nó cho mọi việc liên quan UI.
