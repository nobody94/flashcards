# Kế hoạch từng bước

Quy tắc: làm xong một bước thì dừng, người dùng duyệt rồi mới sang bước tiếp.
Trạng thái: `[ ]` chưa làm, `[~]` đã làm, chờ duyệt, `[x]` đã duyệt.

## Luật flashcard
- Thẻ chỉ có nút Đọc (phát âm) và hàng ô chữ cái thể hiện độ dài từ. Từ tiếng Anh không hiện.
- Người học nghe rồi gõ từ vào các ô, bấm Enter hoặc "Kiểm tra" để chấm.
- Đoán đúng: mở phần chi tiết (từ tiếng Anh, loại từ, phiên âm, nghĩa tiếng Việt).
- Sai 3 lần: hiện nút "Chi tiết" để xem.
- "Từ tiếp theo": chọn ngẫu nhiên có trọng số, từ chưa xem nhiều hơn từ đã xem (từ cũ vẫn có thể lặp lại).
- Từ đã xem vào tab "Đã xem" ở trang Danh sách từ. Bấm "Từ tiếp theo" khi chưa đoán đúng thì từ vẫn vào danh sách, chấm đỏ (chưa đoán đúng); đoán đúng thì chấm xanh.
- Dữ liệu lưu trong MongoDB.

## Bố cục (cập nhật theo yêu cầu)
Định tuyến bằng hash, không cần thư viện.
- Header: logo "Thẻ từ vựng" (về trang chủ) bên trái; bên phải chỉ có link **Học từ vựng** và link **Danh sách từ** (không có nhãn thống kê).
- **Trang chủ** `#/`: chỉ có ô nhập danh sách từ. Các từ chỉ cách nhau bằng dấu phẩy, nên cụm từ có dấu cách như `ice cream` được giữ nguyên là một từ (`client/src/parseWords.js`).
- **Học từ vựng** `#/hoc`: chỉ có flashcard.
- **Danh sách từ** `#/danh-sach`: hai tab.
  - Tab **Đã xem**: mới xem nhất lên đầu, chấm xanh (đoán đúng) hoặc đỏ (chưa đoán đúng), bấm một từ để mở chi tiết.
  - Tab **Đã thêm**: toàn bộ từ đã lưu. Mỗi từ có dấu x để xóa, có bước xác nhận "Xóa / Hủy" (`DELETE /api/words?word=...`). Xóa từ thì mất luôn nghĩa đã lưu và dấu đã xem của từ đó.

## Các bước
- [x] **Bước 1: Dựng khung, nối MongoDB, nhập từ.** Server Express + MongoDB, client React (Vite), ô nhập danh sách từ (tách, làm sạch, khử trùng, xem trước), lưu và hiển thị danh sách. Có hiệu ứng nút bấm.
  Duyệt: điền `.env`, chạy `npm run dev`, nhập từ, tải lại trang vẫn còn, thấy dữ liệu trong MongoDB.
- [x] **Bước 2: Flashcard và nút "Từ tiếp theo".** Một thẻ với hàng ô chữ cái, chọn ngẫu nhiên có trọng số (từ mới 1, từ đã xem 0,2, không lặp liền kề), ghi số lần đã xem (`POST /api/words/next`). Đã làm kèm nút Đọc (xem Bước 4).
  Duyệt: số ô khớp độ dài từ, từ mới ra nhiều hơn từ cũ.
- [x] **Bước 3: Nhập đoán và luật 3 lần sai.** Gõ vào từng ô (tự nhảy ô, Backspace lùi, mũi tên, dán, Enter để chấm), chấm đúng sai, đếm lần sai, hiện nút "Chi tiết" khi sai đủ 3 lần. Đoán đúng thì ghi `solved` (`POST /api/words/solved`) và mở phần chi tiết (nghĩa tiếng Việt có ở Bước 5). Đã kiểm tra trên giao diện bằng dữ liệu giả.
  Duyệt: thử đúng và sai.
- [x] **Bước 4: Nút Đọc.** Phát âm tiếng Anh bằng trình duyệt, tự đọc khi thẻ mới hiện ra. Đã làm cùng Bước 2, chờ duyệt cùng Bước 3.
  Duyệt: nghe thử.
- [x] **Bước 5: Phần chi tiết.** Từ tiếng Anh, loại từ, phiên âm, nghĩa tiếng Việt. Server tra bằng MyMemory (nghĩa) và dictionaryapi.dev (loại từ, phiên âm), lưu cache vào MongoDB (`GET /api/words/detail`). Có trạng thái đang tra và nút "Thử lại" khi lỗi. Hạn chế: nghĩa do dịch máy nên đôi khi sai (ví dụ window ra "cửa số").
  Duyệt: nghĩa hiển thị đúng.
- [x] **Bước 6: Lịch sử (danh sách từ đã xem) và bố cục nhiều trang.** Đã làm theo bố cục mới: header có link, trang chủ chỉ nhập từ, trang Học từ vựng chỉ có thẻ, trang Danh sách từ có hai tab "Đã xem" (từ, nghĩa, chấm đúng/chưa đúng, bấm để xem chi tiết) và "Đã thêm". Lịch sử lấy từ `seenCount`, `lastSeenAt`, `solved` trong MongoDB nên không cần collection `history` riêng.
  Duyệt: nội dung và thứ tự đúng, điều hướng đúng ý.
- [~] **Bước 7: Hoàn thiện.** Đã làm: hiệu ứng lật thẻ khi sang từ mới (360ms, kèm rung khi sai, nhảy khi đúng từ Bước 3), giao diện điện thoại (cỡ ô chữ nhỏ hơn, từ dài tự xuống hàng, không tràn ngang), banner lỗi có nút "Thử lại", nút "Xóa lịch sử" ở tab Đã xem có xác nhận (`POST /api/words/reset-seen`, giữ danh sách từ và nghĩa, chỉ đưa các từ về chưa xem). Xóa từ đã làm ở tab Đã thêm.
  Duyệt: nghiệm thu.

## Thiết kế
Bản thiết kế flashcard và ô nhập từ đã trình bày trong cuộc trò chuyện (tông xanh dương, Nunito). Vị trí panel Lịch sử đã đổi, xem mục Bố cục ở trên.
