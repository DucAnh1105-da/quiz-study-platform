# Báo cáo kiểm thử

## 1. Kiểm thử tự động

Quy trình CI chạy `npm test` trước khi build và xuất bản website.

Các nhóm kiểm thử:
- Giữ đúng liên kết phương án – đáp án khi trộn phương án.
- Tôn trọng tùy chọn bật/tắt trộn thứ tự câu hỏi.
- Giới hạn số câu trong đề.
- Chấm đúng, sai, bỏ trống và câu không đủ điều kiện chấm.
- Không đưa câu tự luận vào phép chấm trắc nghiệm.
- Kiểm tra tính toàn vẹn ngân hàng: 365 ID duy nhất, 354 trắc nghiệm, 11 tự luận, đáp án MCQ tồn tại trong danh sách phương án.
- Kiểm tra 70 câu từ `CK EN1003 4.pdf` đều có đáp án và trạng thái được chấp nhận theo xác nhận của người dùng.

## 2. Build và triển khai

- `npm run build` chạy TypeScript (`tsc -b`) và Vite.
- GitHub Actions chạy unit tests rồi build thư mục `docs/`.
- GitHub Pages sử dụng `docs/` trên nhánh `main`.

## 3. Rà soát dữ liệu hiện tại

| Hạng mục | Kết quả |
| --- | ---: |
| Tổng câu hỏi | 365 |
| Trắc nghiệm | 354 |
| Tự luận | 11 |
| MCQ thiếu đáp án | 0 |
| MCQ có đáp án không thuộc phương án | 0 |
| ID trùng | 0 |
| Câu hỏi rỗng | 0 |
| Câu được đánh dấu đã xác minh/chấp nhận | 365 |

Lưu ý: kiểm tra tự động xác nhận tính nhất quán nội bộ của JSON; việc đối chiếu từng chữ cái trong 70 câu mã đề 2211 với bản PDF gốc cần có lại bản PDF nguồn trong phiên làm việc. Không xem kiểm tra cấu trúc JSON là bằng chứng thay thế cho đối chiếu trực tiếp tài liệu.

## 4. Các kiểm tra giao diện cần thực hiện thực tế

- Kiểm tra responsive trên điện thoại và tablet.
- Kiểm tra luồng làm lại câu sai trên trình duyệt thật.
- Kiểm tra lưu dữ liệu `localStorage` qua nhiều phiên và nhiều tab.
