# Ôn tập Con người và Môi trường (EN1003)

Website ôn tập trắc nghiệm được xây dựng từ các tài liệu đề thi/bộ câu hỏi môn **Con người và Môi trường (EN1003)**.

- Repository: https://github.com/DucAnh1105-da/quiz-study-platform
- Website (GitHub Pages): https://ducanh1105-da.github.io/quiz-study-platform/

## Tính năng

- **Tổng quan**: tổng số câu, số đã làm, tỷ lệ đúng, tiến độ, theo dõi theo chủ đề và lịch sử bài làm.
- **Ngân hàng câu hỏi**: tìm kiếm, lọc theo chủ đề/trạng thái/yêu thích, xem thông tin nguồn, chọn số lượng ôn.
- **Ôn tập**: một câu/từng lượt, chấm ngay (nếu có đáp án), đánh dấu xem lại, câu trước/câu sau, kết thúc nhanh.
- **Kiểm tra**: chọn chủ đề/số câu/thời gian, trộn câu hỏi và phương án (giữ đúng liên kết đáp án), nộp bài, xem kết quả và làm lại các câu sai.
- **Thống kê**: hiệu quả theo chủ đề, câu thường sai, lịch sử bài kiểm tra.
- **Chế độ sáng/tối**, responsive di động/tablet/desktop, dữ liệu lưu bằng `localStorage` (không cần backend).

## Công nghệ

React 18 + TypeScript + Vite, CSS thuần (biến chủ đề), Lucide icons, Vitest cho logic. Triển khai miễn phí trên GitHub Pages.

## Ngân hàng câu hỏi

- Tổng: **365 câu** (354 trắc nghiệm, 11 tự luận).
- Nguồn: `Tổng hợp các câu hỏi kiểm tra.docx` (195 câu, 10 bài kiểm tra), `CK EN1003 4.pdf` (70 câu, mã đề 2211), `CK EN1003 1.pdf` và `7.pdf` (50 câu mỗi file, là báo cáo xem lại làm bài có đáp án).
- **Đáp án:** 100 câu từ `CK EN1003 1.pdf` và `CK EN1003 7.pdf` có đáp án trong báo cáo xem lại LMS. 70 câu từ đề 2211 (`CK EN1003 4.pdf`) đã có đáp án và lời giải trích từ file nguồn; theo xác nhận của người dùng, các đáp án trong file gốc được chấp nhận là đúng và đã bật `verified: true`. 5 câu trùng nội dung được đánh dấu `duplicate_of` và giữ lại.

## Chạy dự án

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # build ra docs/ (dùng cho GitHub Pages)
npm run preview  # xem bản build (dùng thư mục docs/)
npm test         # unit tests
```

## Cấu trúc

```
src/
  data/question_bank.json   ngân hàng câu hỏi (nguồn dữ liệu duy nhất)
  pages/                    Dashboard, Bank, Practice, Exam, Stats
  components/               Layout, QuestionView
  utils/                    quiz.ts (build/grading), storage.ts
  types.ts
reports/extraction_report.md   báo cáo trích xuất
reports/TEST_REPORT.md         báo cáo kiểm thử
review_required.json           danh sách cần kiểm tra thủ công
```

## Triển khai

GitHub Pages được cấu hình để phục vụ thư mục `docs/` (nhánh `main`, path `/docs`). `npm run build` xuất bản build vào `docs/`, nên sau khi thay đổi mã cần chạy lại `npm run build` và commit thư mục `docs/`.

Khi có đáp án cho 70 câu còn lại, chỉ cần điền `correct_answer` (`A`–`E`) vào `src/data/question_bank.json`, chạy `npm run build` và commit `docs/`.

## Hạn chế

- 70 câu đề 2211 được đánh dấu đã xác minh theo đáp án trong file nguồn và xác nhận của người dùng.
- `CK EN1003 2.pdf`, `CK EN1004 3.pdf` (scan) và `9.pdf` (lỗi dấu) chưa được tích hợp; `5.pdf`/`6.pdf` không có đáp án. Chi tiết trong `review_required.json`.
- 5 câu trùng nội dung được giữ lại và đánh dấu `duplicate_of`; nên lọc trùng trước khi dùng để thi.


### Quy tắc chấm điểm

Website chỉ tự động chấm câu trắc nghiệm (`type: mcq`) có `correct_answer` hợp lệ và `verified: true`. Câu tự luận (`type: essay`) hiển thị câu trả lời tham khảo, lưu nội dung người học nhập trong phiên ôn tập và không tính vào điểm trắc nghiệm.
