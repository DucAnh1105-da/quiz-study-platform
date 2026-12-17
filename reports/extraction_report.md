# Báo cáo trích xuất và cập nhật ngân hàng câu hỏi

## 1. Kết quả hiện tại

| Nhóm | Số câu |
| --- | ---: |
| Trắc nghiệm gốc được bảo toàn | 354 |
| Trắc nghiệm bổ sung có nguồn | 15 |
| **Tổng câu trắc nghiệm trong ngân hàng** | **369** |
| Tự luận đưa vào ngân hàng | **0** |

Ngân hàng chỉ chứa câu hỏi trắc nghiệm (MCQ). Toàn bộ 354 câu trắc nghiệm trước cập nhật được giữ nguyên; bổ sung 15 câu Q0366–Q0380. Không xóa câu trắc nghiệm vì trùng nội dung.

11 câu tự luận Q0185–Q0195 được loại khỏi tập dữ liệu phục vụ luyện tập theo phạm vi yêu cầu. Việc này không ảnh hưởng đến bất kỳ câu trắc nghiệm nào.

## 2. Nguồn của 354 câu trắc nghiệm gốc

| Tài liệu | Số câu |
| --- | ---: |
| Tổng hợp các câu hỏi kiểm tra.docx | 184 MCQ |
| CK EN1003 4.pdf | 70 MCQ |
| CK EN1003 1.pdf | 50 MCQ |
| CK EN1003 7.pdf | 50 MCQ |
| **Tổng** | **354 MCQ** |

## 3. 15 câu trắc nghiệm bổ sung

Các câu Q0366–Q0380 được biên soạn mới, có đáp án, giải thích và liên kết nguồn trong trường `note`.

- IPCC AR6: tác động của con người và cơ chế khí nhà kính.
- UNEP Ozone Secretariat: Nghị định thư Montreal, ozone, UV-B và HFC.
- UNEP: ô nhiễm nhựa và ảnh hưởng đến hệ sinh thái thủy sinh.
- WHO: nước uống an toàn, ô nhiễm vi sinh, vệ sinh, SDG 6 và sức khỏe đô thị.

## 4. Nguồn chưa tích hợp / cần kiểm chứng

- `CK EN1003 2.pdf` và `CK EN1004 3.pdf`: bản scan toàn trang, cần OCR và kiểm chứng.
- `CK EN1003 9.pdf`: lỗi mã hóa tiếng Việt và chưa có đáp án.
- `CK EN1003 5.pdf` và `CK EN1003 6.pdf`: bộ ôn tập chưa có đáp án đáng tin cậy.
- Chi tiết xử lý nằm trong `review_required.json`.

## 5. Nguyên tắc bảo toàn dữ liệu

1. Ngân hàng luyện tập chỉ chứa câu hỏi có cấu trúc trắc nghiệm.
2. Giữ nguyên toàn bộ câu MCQ gốc, ID, phương án và đáp án.
3. Không xóa câu MCQ chỉ vì trùng nội dung.
4. Câu mới phải có nguồn tham khảo, đáp án hợp lệ và lời giải.
5. Tự động kiểm tra tổng số 369 MCQ, ID duy nhất và đáp án hợp lệ.
