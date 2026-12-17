# Báo cáo kiểm thử

## 1. Kiểm thử tự động

Quy trình CI chạy `npm test` trước khi build và xuất bản website.

Các nhóm kiểm thử:
- Giữ đúng liên kết phương án – đáp án khi trộn phương án.
- Tôn trọng tùy chọn bật/tắt trộn thứ tự câu hỏi.
- Giới hạn số câu trong đề.
- Chấm đúng, sai, bỏ trống và câu không đủ điều kiện chấm.
- Không đưa câu tự luận vào phép chấm trắc nghiệm.
- Kiểm tra ngân hàng có đúng **380 bản ghi: 369 MCQ và 11 tự luận**.
- Kiểm tra ID duy nhất, nội dung câu hỏi không rỗng và đáp án MCQ thuộc danh sách phương án.
- Kiểm tra khôi phục đầy đủ 11 câu tự luận `Q0185–Q0195`.
- Kiểm tra 15 câu bổ sung `Q0366–Q0380` có đáp án, giải thích và trạng thái xác minh.
- Kiểm tra 70 câu từ `CK EN1003 4.pdf` còn nguyên trong ngân hàng.

## 2. Build và triển khai

- `npm run build` chạy TypeScript (`tsc -b`) và Vite.
- GitHub Actions chạy unit tests rồi build thư mục `docs/`.
- GitHub Pages sử dụng `docs/` trên nhánh `main`.

## 3. Rà soát dữ liệu

| Hạng mục | Kết quả |
| --- | ---: |
| Tổng câu hỏi | 380 |
| Trắc nghiệm | 369 |
| Tự luận | 11 |
| MCQ thiếu đáp án | 0 |
| MCQ có đáp án không thuộc phương án | 0 |
| ID trùng | 0 |
| Câu hỏi rỗng | 0 |
| Câu trắc nghiệm có lời giải | 369 |
| Câu tự luận được giữ nguyên | 11 |
| Câu MCQ bổ sung có nguồn | 15 |

Các con số trên là kết quả kiểm tra cấu trúc dữ liệu trong lần cập nhật. CI sẽ chạy lại unit tests và build thực tế sau khi commit.

## 4. Kiểm tra giao diện cần thực hiện

- Kiểm tra responsive trên điện thoại và tablet.
- Kiểm tra luồng làm lại câu sai trên trình duyệt thật.
- Kiểm tra lưu dữ liệu `localStorage` qua nhiều phiên và nhiều tab.
