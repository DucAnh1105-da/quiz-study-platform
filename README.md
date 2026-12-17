# Ôn tập Con người và Môi trường (EN1003)

Website ôn tập trắc nghiệm được xây dựng từ tài liệu đề thi/bộ câu hỏi môn **Con người và Môi trường (EN1003)**.

- Repository: https://github.com/DucAnh1105-da/quiz-study-platform
- Website (GitHub Pages): https://ducanh1105-da.github.io/quiz-study-platform/

## Tính năng

- **Tổng quan**: tổng số câu, số đã làm, tỷ lệ đúng, tiến độ, theo dõi theo chủ đề và lịch sử bài làm.
- **Ngân hàng câu hỏi**: tìm kiếm, lọc theo chủ đề/trạng thái/yêu thích, xem thông tin nguồn, chọn số lượng ôn.
- **Ôn tập**: một câu/từng lượt, chấm ngay với câu trắc nghiệm có đáp án, đánh dấu xem lại, câu trước/câu sau.
- **Kiểm tra**: chọn chủ đề/số câu/thời gian, trộn câu hỏi và phương án, nộp bài, xem kết quả và làm lại các câu sai.
- **Thống kê**: hiệu quả theo chủ đề, câu thường sai, lịch sử bài kiểm tra.
- **Chế độ sáng/tối**, responsive, dữ liệu lưu bằng `localStorage` (không cần backend).

## Ngân hàng câu hỏi

- **Tổng: 380 câu** — 369 trắc nghiệm và 11 tự luận.
- **354 câu trắc nghiệm gốc** được giữ nguyên từ bốn nguồn: `Tổng hợp các câu hỏi kiểm tra.docx` (184 câu), `CK EN1003 4.pdf` (70 câu), `CK EN1003 1.pdf` (50 câu) và `CK EN1003 7.pdf` (50 câu).
- **11 câu tự luận Q0185–Q0195** được khôi phục nguyên bản từ lịch sử Git. Các câu này từng bị xóa trong commit `2b088d3`; bản khôi phục lấy từ commit cha `3dad37b`. Câu tự luận được hiển thị và không tính điểm trắc nghiệm.
- **15 câu trắc nghiệm bổ sung Q0366–Q0380** được biên soạn từ tài liệu chính thức của IPCC, UNEP và WHO. Mỗi câu có lời giải và liên kết nguồn trong trường `note`.
- Các câu trùng nội dung được giữ lại, không xóa khỏi ngân hàng. Trạng thái xác minh của câu bổ sung phản ánh việc đáp án đã được đối chiếu với nguồn tham khảo nêu trong từng câu.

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
src/data/question_bank.json       ngân hàng câu hỏi (nguồn dữ liệu duy nhất)
src/data/question_bank.test.ts    kiểm tra tính toàn vẹn ngân hàng
src/pages/                         Dashboard, Bank, Practice, Exam, Stats
src/components/                    Layout, QuestionView
src/utils/                         logic đề thi/chấm điểm và lưu trữ
reports/extraction_report.md       báo cáo nguồn và trích xuất
reports/TEST_REPORT.md             báo cáo kiểm thử
review_required.json               nguồn còn cần OCR/đối chiếu thủ công
```

## Triển khai

GitHub Pages phục vụ thư mục `docs/` trên nhánh `main`. GitHub Actions chạy kiểm thử, build và cập nhật `docs/` sau mỗi thay đổi mã/dữ liệu phù hợp.

## Nguồn chưa tích hợp

Các tài liệu scan/lỗi mã hóa hoặc chưa có đáp án đáng tin cậy (`CK EN1003 2.pdf`, `CK EN1004 3.pdf`, `CK EN1003 9.pdf`, `CK EN1003 5.pdf`, `CK EN1003 6.pdf`) vẫn được ghi trong `review_required.json`. Không tự tạo nội dung để giả làm câu trích từ các tài liệu này. Khi có bản gốc rõ nét/đáp án chính thức, có thể bổ sung tiếp mà không thay thế các câu hiện có.

## Quy tắc chấm điểm

Hệ thống chỉ tự động chấm câu trắc nghiệm có đáp án hợp lệ và `verified: true`. Câu tự luận hiển thị câu trả lời tham khảo, cho phép người học tự nhập nội dung và không tính vào điểm trắc nghiệm.
