# Báo cáo kiểm thử

## 1. Kiểm thử đơn vị (Vitest)

`npm test` — 4/4 test pass:

- Giữ đúng liên kết phương án–đáp án sau khi trộn (40 lần lặp).
- Giới hạn số câu hỏi trong bài kiểm tra (count = 0 là lấy toàn bộ).
- Chấm đúng/sai/chưa trả lời/chưa có đáp án; tính điểm trên thang 10.
- Xử lý câu tự luận như “chưa chấm được”.

## 2. Build

`npm run build` (TypeScript + Vite) — thành công, output `docs/`.

## 3. Kiểm thử giao diện (E2E trình duyệt)

Áp dụng tại `http://127.0.0.1:5173` (dev server):

| Kịch bản | Kết quả |
| --- | --- |
| Mở trang tổng quan | Hiển thị 365 câu, 354 trắc nghiệm, 11 tự luận, 100 đáp án đã kiểm chứng |
| Mở Ngân hàng câu hỏi | 365 thẻ câu hỏi, danh sách chủ đề, bộ lọc hoạt động |
| Ôn tập câu có đáp án | Chọn đáp án đúng: “Chính xác — Đáp án đúng là C”; chọn sai: “Chưa đúng — Đáp án đúng là …” |
| Kiểm tra: 10 câu của bộ LMS, trả lời hết, nộp bài | Kết quả 2/10 (2 đúng, 8 sai, 0 chưa trả lời), điểm 2/10, xem lại có đáp án đúng; danh sách không còn lỗi header/page |
| Console/runtime | Không có lỗi (`window.onerror` rỗng) |
| Site triển khai (GitHub Pages) | `https://ducanh1105-da.github.io/quiz-study-platform/` trả 200, hiển thị 365 câu |

Lưu ý: 100 câu có đáp án được chấm tự động; 70 câu đề 2211 và 11 câu tự luận hiển thị “chưa chấm được” vì thiếu đáp án hợp lệ, không tự suy luận.

## 4. Kiểm thử thủ công còn thiếu

- Responsive thực tế trên điện thoại/tablet (chưa thu thập mật độ điểm từng kích thước).
- Luồng “làm lại các câu sai” khi có ít nhất một câu có đáp án (chưa thử vì hiện 0 câu chấm được).
- Đồng bộ đồng thời nhiều tab (chưa triển khai).

## 5. Vấn đề dữ liệu đã ghi nhận

- `CK EN1003 4.pdf` và `8.pdf`: cùng mã đề 2211 nhưng khóa đáp án xung đột và không khớp nội dung → không dùng để chấm.
- `CK EN1003 1.pdf`, `7.pdf`: báo cáo xem lại làm bài, khung trích xuất không ổn định → chưa đưa vào ngân hàng.
- `CK EN1003 2.pdf`, `CK EN1004 3.pdf`: scan toàn trang, không có text → cần OCR.
- `CK EN1003 9.pdf`: text lỗi dấu, không có đáp án.
- `CK EN1003 5.pdf`, `6.pdf`: bộ ôn tập không có đáp án, chưa tích hợp để tránh trùng lặp.
