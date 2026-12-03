---
name: bobine-design
description: Bobine's design system and UI workflow. Use for ANY UI work in this repo — building or redesigning a screen, component, modal, empty state, icon, animation, copy, or reviewing how something looks — so it matches Bobine's retro cinema style (cream/plum/terra palette, Oswald + Be Vietnam Pro, film-strip and ticket motifs, orange film-reel mascot).
---

# Bobine design workflow

## 1. Nạp ngữ cảnh (luôn làm trước)

1. Đọc `DESIGN.md` ở gốc repo — nguồn sự thật cho màu, font, spacing, bo góc, motif, linh vật, pattern, giọng văn.
2. Đọc `src/theme.js` và lướt `src/components/ui.js` để biết token/component hiện có (có thể mới hơn DESIGN.md).
3. Tìm một màn hình có pattern gần giống trong `src/screens/` và bám theo nó
   (card + list → `ProfileScreen`/`SettingsScreen`; chọn option → `StartScreen`/`FlashcardsScreen`;
   video + phụ đề + popover → `WatchScreen`; quiz đúng/sai → `ReviewScreen`; rỗng/khách → `ExploreScreen`, `LoginPrompt`).

## 2. Khi viết code

- Màu từ `C`, font qua `<T f="…">`, ảnh từ `IMG` + `RATIO`. Không `<Text>`, không `fontWeight`, không hex mới.
- Dùng component trong `ui.js` trước (`Btn`, `Ribbon`, `Film`, `Ticket`, `Scallop`, `TChip`, `Body`, `Header`, `SubBar`, `Press`, `Pop`…).
- Kích thước theo `useVW()` + `clamp()` (khung tối đa 430px).
- Chuỗi qua `t()`, thêm bản EN vào `src/lib/i18n.js`.
- Thêm token/component mới → đưa vào `theme.js`/`ui.js` **và** cập nhật `DESIGN.md`.
- Chạy checklist §15 của `DESIGN.md` trước khi báo xong.

## 3. Kiểm tra bằng mắt

Chạy `npm run web` (cấu hình `bobine-web` trong `.claude/launch.json`, cổng 8081), mở trong Browser pane, chụp màn hình ở ~430px và so với các màn hình lân cận.

## 4. Kết hợp skill thiết kế đã cài

Các skill dưới đây đã có sẵn ở cấp user. Gọi khi phù hợp — nhưng **token và quy tắc của Bobine luôn thắng** mọi mặc định của skill
(vd. `design-skills:design-elevation` lấy Tailwind làm hệ token, ở đây phải dịch sang `C`/`F` của Bobine).

| Việc | Skill |
|---|---|
| Hướng thẩm mỹ cho màn hình/component mới | `frontend-design:frontend-design` |
| Review/critique giao diện vừa làm | `design:design-critique` hoặc `design-skills:design-critique` |
| Kiểm tra accessibility (WCAG, tương phản, role) | `design-skills:accessibility-audit` hoặc `design:accessibility-review` |
| Microinteraction, animation, state | `design-skills:interaction-design` |
| Câu chữ UI, thông báo lỗi, empty state | `design-skills:ux-writing` hoặc `design:ux-copy` |
| Mở rộng / chuẩn hoá design system, token | `design-skills:design-systems` hoặc `design:design-system` |
| Spec bàn giao cho dev | `design:design-handoff` |
