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

- Tổng: **265 câu** (254 trắc nghiệm, 11 tự luận).
- Nguồn: `Tổng hợp các câu hỏi kiểm tra.docx` (195 câu, 10 bài kiểm tra) và `CK EN1003 4.pdf` (70 câu, mã đề 2211).
- **Đáp án**: 0 câu đang có đáp án chính thức được kiểm chứng. Khóa đáp án trong `CK EN1003 4.pdf`/`8.pdf` không khớp nội dung câu (ví dụ câu 1 khóa D trong khi đáp án đúng là B), nên không dùng để tự động chấm. Xem `review_required.json` và `docs/extraction_report.md`.

Đây là lựa chọn có chủ đích theo nguyên tắc không tự suy luận đáp án. Khi có đáp án chính thức, chỉ cần điền `correct_answer` vào `src/data/question_bank.json` (giá trị `A`–`E`), ứng dụng sẽ tự động chấm.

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

## Hạn chế

- Chế độ chấm tự động hiện chưa có dữ liệu đáp án để chấm.
- Một số tài liệu scan/`CK EN1003 1.pdf`, `7.pdf`, `9.pdf` chưa được tích hợp do lỗi văn bản/scan hoặc khung trích xuất không ổn định; chi tiết trong `review_required.json`.
- Dữ liệu chỉ lưu trên trình duyệt; xoá cache sẽ mất lịch sử.
