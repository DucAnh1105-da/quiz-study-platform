# Báo cáo trích xuất và rà soát ngân hàng câu hỏi

## 1. Tình trạng hiện tại

- Tổng số câu hỏi: **365**.
- Trắc nghiệm: **354**.
- Tự luận: **11**.
- Câu trắc nghiệm không có `correct_answer`: **0**.
- Câu trắc nghiệm có đáp án không khớp khóa phương án: **0**.
- 11 câu tự luận đều có nội dung trả lời tham khảo trong trường `correct_answer`.

## 2. Nguồn dữ liệu

| Tài liệu | Số câu | Trạng thái đáp án |
| --- | ---: | --- |
| Tổng hợp các câu hỏi kiểm tra.docx | 195 | 184 trắc nghiệm và 11 tự luận; đã có đáp án/nội dung trả lời trong ngân hàng |
| CK EN1003 4.pdf | 70 | Đã điền đáp án và giải thích từ file nguồn; theo xác nhận của người dùng, các đáp án nguồn được xem là đúng và đặt `verified: true` |
| CK EN1003 1.pdf | 50 | Đáp án từ báo cáo xem lại LMS |
| CK EN1003 7.pdf | 50 | Đáp án từ báo cáo xem lại LMS |

## 3. Kết quả rà soát tự động

- Kiểm tra 365 bản ghi.
- Không phát hiện câu trắc nghiệm thiếu đáp án.
- Không phát hiện đáp án trỏ tới phương án không tồn tại.
- Không phát hiện câu trắc nghiệm thiếu giải thích.
- 70 câu thuộc đề 2211 đã được bật `verified: true` theo xác nhận của người dùng rằng đáp án trong file nguồn là đáp án đúng.
- Đã sửa diễn đạt Q0242 để ghi rõ màu AQI nguy hại của US EPA là maroon (nâu sẫm).
- Đã sửa phương án và giải thích Q0250: nước uống an toàn không đồng nghĩa với nước không chứa bất kỳ chất hòa tan nào; phải đáp ứng giới hạn vi sinh, hóa học và cảm quan.

## 4. Cần kiểm tra tiếp

- Chỉ rà soát riêng từng câu nếu có bằng chứng phát hiện sai sót; không cần giữ toàn bộ 70 câu ở trạng thái chưa xác minh.
- OCR và kiểm chứng các tài liệu scan `CK EN1003 2.pdf` và `CK EN1004 3.pdf`.
- Chuẩn hóa văn bản `CK EN1003 9.pdf` bị lỗi mã hóa.
- Xem xét tích hợp các câu trong `CK EN1003 5.pdf` và `6.pdf` sau khi đối chiếu trùng lặp và tìm được đáp án đáng tin cậy.

## 5. Nguyên tắc

Trạng thái `verified: true` trong ngân hàng phản ánh việc đáp án được chấp nhận theo nguồn gốc tài liệu và xác nhận của người dùng; nếu phát hiện mâu thuẫn cụ thể, cần rà soát đúng câu đó.
