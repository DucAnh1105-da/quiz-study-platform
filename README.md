# Ôn tập Con người và Môi trường (EN1003)

Website ôn tập trắc nghiệm được xây dựng từ tài liệu đề thi/bộ câu hỏi môn **Con người và Môi trường (EN1003)**.

- **Repository:** https://github.com/DucAnh1105-da/quiz-study-platform
- **Website:** https://ducanh1105-da.github.io/quiz-study-platform/

## Tính năng

- **Tổng quan:** tổng số câu, số đã làm, tỷ lệ đúng, tiến độ và lịch sử bài làm.
- **Ngân hàng câu hỏi:** tìm kiếm, lọc theo chủ đề/trạng thái/yêu thích, xem nguồn và chọn số lượng ôn.
- **Ôn tập:** luyện từng câu, chấm ngay, đánh dấu xem lại và chuyển câu.
- **Kiểm tra:** chọn chủ đề/số câu/thời gian, trộn câu hỏi và phương án, nộp bài, xem kết quả và làm lại câu sai.
- **Thống kê:** hiệu quả theo chủ đề, câu thường sai và lịch sử kiểm tra.
- Giao diện sáng/tối, responsive; dữ liệu lưu bằng `localStorage`.

## Ngân hàng câu hỏi

- **369 câu trắc nghiệm**; không đưa câu tự luận vào ngân hàng luyện tập.
- **354 câu trắc nghiệm gốc** được bảo toàn từ bốn nguồn: `Tổng hợp các câu hỏi kiểm tra.docx` (184 câu), `CK EN1003 4.pdf` (70 câu), `CK EN1003 1.pdf` (50 câu) và `CK EN1003 7.pdf` (50 câu).
- **15 câu trắc nghiệm bổ sung Q0366–Q0380** được biên soạn từ tài liệu chính thức của IPCC, UNEP và WHO. Mỗi câu có đáp án, giải thích và liên kết nguồn.
- **11 câu tự luận Q0185–Q0195 không được đưa vào ngân hàng** theo phạm vi ôn tập trắc nghiệm. Việc loại các câu tự luận không làm thay đổi hay xóa bất kỳ câu trắc nghiệm nào.
- Các câu trùng nội dung được giữ lại; không tự ý xóa câu trùng.

### Nguồn tham khảo cho 15 câu bổ sung

- IPCC AR6 Synthesis Report: https://www.ipcc.ch/report/ar6/syr/summary-for-policymakers/
- UNEP Ozone Secretariat: https://ozone.unep.org/treaties/montreal-protocol
- UNEP – Plastic pollution: https://www.unep.org/interactives/beat-pollution/
- WHO – Drinking-water: https://www.who.int/news-room/fact-sheets/detail/drinking-water/
- WHO – Sanitation: https://www.who.int/news-room/fact-sheets/detail/sanitation
- WHO – Urban health: https://www.who.int/news-room/fact-sheets/detail/urban-health

## Chạy dự án

```bash
npm install
npm run dev
npm run build
npm run preview
npm test
```

## Cấu trúc

```
src/data/question_bank.json       ngân hàng 369 câu trắc nghiệm
src/data/question_bank.test.ts    kiểm tra tính toàn vẹn ngân hàng
src/pages/                         Dashboard, Bank, Practice, Exam, Stats
src/components/                    Layout, QuestionView
src/utils/                         logic đề thi/chấm điểm và lưu trữ
reports/extraction_report.md       báo cáo nguồn và trích xuất
reports/TEST_REPORT.md             báo cáo kiểm thử
review_required.json               nguồn còn cần OCR/đối chiếu thủ công
```

## Triển khai

GitHub Pages phục vụ thư mục `docs/` trên nhánh `main`. GitHub Actions kiểm thử, build và cập nhật `docs/`.

## Nguồn chưa tích hợp

Các tài liệu scan/lỗi mã hóa hoặc chưa có đáp án đáng tin cậy (`CK EN1003 2.pdf`, `CK EN1004 3.pdf`, `CK EN1003 9.pdf`, `CK EN1003 5.pdf`, `CK EN1003 6.pdf`) vẫn được ghi trong `review_required.json`. Chỉ bổ sung khi có nội dung đọc được và đáp án đủ tin cậy.
