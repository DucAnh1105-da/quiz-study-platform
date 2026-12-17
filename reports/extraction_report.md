# Báo cáo trích xuất và cập nhật ngân hàng câu hỏi

## 1. Kết quả hiện tại

| Nhóm | Số câu |
| --- | ---: |
| Trắc nghiệm gốc được bảo toàn | 354 |
| Tự luận gốc được khôi phục | 11 |
| Trắc nghiệm bổ sung có nguồn | 15 |
| **Tổng cộng** | **380** |

Ngân hàng hiện có **369 câu trắc nghiệm** và **11 câu tự luận**. Tất cả 354 câu trắc nghiệm đang có trước đợt cập nhật được giữ nguyên; không thay nội dung, đáp án, lời giải hoặc ID của các câu đó.

## 2. Nguồn của ngân hàng gốc

| Tài liệu | Số câu | Ghi chú |
| --- | ---: | --- |
| Tổng hợp các câu hỏi kiểm tra.docx | 184 MCQ + 11 tự luận | 11 câu tự luận Q0185–Q0195 được khôi phục từ lịch sử Git |
| CK EN1003 4.pdf | 70 MCQ | Mã đề 2211 |
| CK EN1003 1.pdf | 50 MCQ | Báo cáo xem lại LMS |
| CK EN1003 7.pdf | 50 MCQ | Báo cáo xem lại LMS |
| **Tổng ngân hàng gốc** | **354 MCQ + 11 tự luận** | Giữ nguyên bản ghi trùng; không xóa câu |

## 3. Khôi phục 11 câu tự luận

Lịch sử Git cho thấy commit `2b088d3` có thông điệp “Remove essay questions from EN1003 question bank”. 11 câu tự luận có ID liên tục từ `Q0185` đến `Q0195` được lấy lại nguyên bản từ commit cha `3dad37b25de9c9e6a69a047918f3b1f5716028de`. Không viết lại hoặc rút gọn nội dung các câu này.

## 4. 15 câu trắc nghiệm bổ sung

Các câu `Q0366–Q0380` được biên soạn mới, phân biệt với câu trích từ đề gốc và có liên kết nguồn trong trường `note`.

- IPCC AR6: tác động của con người và cơ chế khí nhà kính.
- UNEP Ozone Secretariat: Nghị định thư Montreal, ozone, UV-B và HFC.
- UNEP: ô nhiễm nhựa và ảnh hưởng đến hệ sinh thái thủy sinh.
- WHO: nước uống an toàn, ô nhiễm vi sinh, vệ sinh, SDG 6 và sức khỏe đô thị.

Các câu bổ sung có đáp án và giải thích đối chiếu với nguồn chính thức. Không dùng chúng để thay thế bất kỳ câu nào từ đề gốc.

## 5. Nguồn chưa tích hợp / cần kiểm chứng

- `CK EN1003 2.pdf` và `CK EN1004 3.pdf`: bản scan toàn trang, cần OCR và kiểm chứng.
- `CK EN1003 9.pdf`: lỗi mã hóa tiếng Việt và chưa có đáp án.
- `CK EN1003 5.pdf` và `CK EN1003 6.pdf`: bộ ôn tập chưa có đáp án đáng tin cậy.
- Chi tiết xử lý nằm trong `review_required.json`.

## 6. Nguyên tắc bảo toàn dữ liệu

1. Không xóa câu hỏi chỉ vì trùng nội dung; câu trùng được giữ lại và có thể gắn `duplicate_of`.
2. Không ghi đè ngân hàng bằng một tập câu hỏi được tạo lại từ nguồn thiếu.
3. Câu mới phải có nguồn tham khảo, đáp án hợp lệ và lời giải.
4. Kiểm thử phải xác nhận số lượng, ID duy nhất, đáp án hợp lệ và sự tồn tại của toàn bộ 11 câu tự luận.
