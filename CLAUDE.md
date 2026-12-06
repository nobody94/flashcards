# Thẻ từ vựng tiếng Anh (reading-english)

Web học từ vựng: nhập danh sách từ tiếng Anh (chỉ cách nhau bằng dấu phẩy, cụm từ có dấu cách được giữ nguyên), hiển thị từng flashcard, nghe phát âm, đoán từ bằng các ô chữ cái, xem nghĩa tiếng Việt sau khi đoán đúng hoặc sai 3 lần.

Kế hoạch từng bước và trạng thái duyệt: xem [ke-hoach.md](ke-hoach.md). Chỉ làm bước tiếp theo khi người dùng đã duyệt bước trước.

## Quy tắc làm việc
- Trả lời người dùng bằng tiếng Việt.
- Làm đúng một bước mỗi lần, dừng lại để người dùng duyệt. Cập nhật trạng thái trong ke-hoach.md khi xong bước.
- Không đọc, không in, không commit file `.env` (chứa chuỗi kết nối MongoDB). Chỉ sửa `.env.example`.

## Kiến trúc
- `server/`: Node.js + Express + MongoDB (driver chính thức, ES modules). Cổng 3001.
- `client/`: React + Vite (JavaScript). Cổng 5173, proxy `/api` sang server.
- Gốc dự án: `package.json` (script chạy cả hai), `.env`, `.env.example`.
- Collection `words`: `word`, `key` (chữ thường, unique), `meaning`, `seenCount`, `lastSeenAt`, `solved`, `createdAt`.
- "Xóa lịch sử" (`POST /api/words/reset-seen`) chỉ đặt lại `seenCount`, `lastSeenAt`, `solved`; không xóa từ hay nghĩa.
- Lịch sử "Từ đã xem" lấy từ `words` (`seenCount > 0`, sắp theo `lastSeenAt`), chưa cần collection riêng.
- Trang (định tuyến hash, `client/src/useHashRoute.js`): `#/` trang chủ (chỉ nhập từ), `#/hoc` chỉ flashcard, `#/danh-sach` hai tab: "Đã xem" và "Đã thêm" (tab Đã thêm có xóa từ, luôn xác nhận trước khi xóa). Header chỉ có logo và hai link Học từ vựng, Danh sách từ.

## Tra nghĩa
- Server tra nghĩa tiếng Việt bằng MyMemory (`en|vi`, miễn phí, không key, giới hạn theo ngày) và loại từ/phiên âm bằng dictionaryapi.dev, trong `server/dictionary.js`. Kết quả lưu vào `words` (`meaning`, `alts`, `phonetic`, `pos`), lần sau đọc từ DB. Lỗi tra thì không lưu cache.
- Chỉ gửi từ vựng ra dịch vụ ngoài, không gửi thông tin cá nhân.

## Lệnh
- `npm run setup`: cài thư viện cho cả server và client.
- `npm run dev`: chạy server và client cùng lúc, mở http://localhost:5173.

## Quy ước thiết kế
- Tông xanh dương, font Nunito (hỗ trợ tiếng Việt), góc bo tròn lớn, bóng mềm.
- Màu: nền `#EEF5FF`, chính `#2F7BEA`, đậm `#1F5FC4`, nhạt `#DCEAFF`, chữ `#1B2B4A`, đúng `#2EAD6B`, sai `#E5604D`.
- Biến CSS nằm đầu `client/src/styles.css`. Không viết màu cứng ở nơi khác.
- Từ tiếng Anh không hiển thị trên flashcard khi đang đoán, chỉ hiện trong phần chi tiết.
- Từ chọn ngẫu nhiên có trọng số: từ chưa xem = 1, từ đã xem = 0,2 (hằng số `WEIGHT_*` trong `server/words.js`), không lặp lại ngay từ vừa xem. Chọn và ghi `seenCount` ở server (`POST /api/words/next`).

## Chuyển động (skill `motion-design`, `.claude/skills/motion-design`)
- Phong cách Playful: thời lượng 150-300ms, easing nảy nhẹ `cubic-bezier(0.175, 0.885, 0.32, 1.275)`.
- Nút bấm: rê chuột nâng 1-2px (dưới 100ms), nhấn thu nhỏ 0.97 (dưới 150ms), thả nảy về 1.0 (200-300ms).
- Rung ô chữ khi sai 300-400ms, 2-3 lần, không nảy quá đà. Nhảy nhẹ khi đúng.
- Xuất hiện danh sách: stagger 40ms mỗi phần tử, tổng dưới 500ms.
- Luôn tôn trọng `prefers-reduced-motion`.
