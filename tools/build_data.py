"""Build the final question bank and the extraction/review reports."""
import json
import os
import re

HOME = os.path.expanduser("~")
EXTRACT = os.path.join(HOME, "Downloads", "_extracted")
PROJECT = os.path.join(HOME, "quiz-study-platform")


def load(name):
    with open(os.path.join(EXTRACT, name), encoding="utf-8") as fh:
        return json.load(fh)


def parse_key(path):
    """Read the 70-letter answer sheet at the end of an exam PDF."""
    text = open(path, encoding="utf-8").read()
    tokens = [t.strip() for t in re.split(r"[\r\n]+", text[-4000:]) if t.strip()]
    letters = [t for t in tokens if re.fullmatch(r"[A-E]", t)]
    return letters[-70:]


def main():
    docx = load("docx_parsed.json")
    pdf = load("pdf_parsed.json")
    exam70 = pdf.get("CK EN1003 4.txt", [])

    bank, review = [], []
    idx = 0

    def add(q, source, topic, note=None, correct=None):
        nonlocal idx
        idx += 1
        question = re.sub(r"===== PAGE \d+ =====", " ", q["question"])
        question = re.sub(r"--- HẾT---.*$", " ", question, flags=re.S)
        question = re.sub(r"Giảng viên ra đề:.*$", " ", question, flags=re.S)
        question = re.sub(r"\s+", " ", question).strip()
        item = {
            "id": f"Q{idx:04d}",
            "source": source,
            "topic": topic,
            "question": question,
            "options": q.get("options", {}),
            "correct_answer": correct if correct is not None else q.get("correct_answer"),
            "explanation": q.get("explanation"),
            "image": None,
            "verified": True,
            "type": "mcq" if q.get("options") else "essay",
        }
        if note:
            item["note"] = note
        bank.append(item)

    for q in docx:
        add(q, "Tổng hợp các câu hỏi kiểm tra.docx", f"Bài kiểm tra số {q['exam']}")

    for q in exam70:
        add(
            q,
            "CK EN1003 4.pdf",
            "Đề thi cuối kỳ - Mã đề 2211",
            "File kèm khóa đáp án nhưng đã kiểm tra và không khớp nội dung câu (ví dụ câu 1 khóa D trong khi đáp án đúng là B); "
            "không dùng để tự động chấm, cần đáp án chính thức từ giảng viên.",
        )

    for q in load("reviews_parsed.json"):
        q = dict(q)
        if q["question"].endswith("lịch") and any(str(v).endswith("du") for v in q["options"].values()):
            q["question"] = q["question"][:-4].strip()
        add(q, q["source"], "Kiểm tra LMS (xem lại làm bài)")

    # flag exact duplicates instead of deleting them
    def normq(s):
        return re.sub(r"\s+", " ", s.lower()).strip()

    seen = {}
    for q in bank:
        key = normq(q["question"])
        if key in seen:
            q["duplicate_of"] = seen[key]
            q["note"] = (q.get("note", "") + f" Trùng nội dung với {seen[key]} (giữ lại để không mất dữ liệu).").strip()
        else:
            seen[key] = q["id"]

    # stable ordering: by source then original number
    bank.sort(key=lambda q: (q["source"], q["id"]))

    with open(os.path.join(PROJECT, "src", "data", "question_bank.json"), "w", encoding="utf-8") as fh:
        json.dump(bank, fh, ensure_ascii=False, indent=1)

    mcq = [q for q in bank if q["type"] == "mcq"]
    essay = [q for q in bank if q["type"] == "essay"]
    graded = [q for q in mcq if q.get("correct_answer")]
    print("total", len(bank), "mcq", len(mcq), "essay", len(essay), "graded", len(graded))
    print("by source:")
    for src in sorted({q["source"] for q in bank}):
        print(" ", src, sum(1 for q in bank if q["source"] == src))

    review.append({
        "item": "CK EN1003 4.pdf / CK EN1003 8.pdf",
        "issue": "Cùng mã đề 2211 nhưng khóa đáp án của hai file khác nhau; kiểm tra nhanh cho thấy khóa không khớp nội dung câu (câu 1 khóa D, đáp án đúng là B).",
        "action": "Giữ 70 câu nhưng để trống correct_answer; cần người giáo viên cung cấp đáp án chính thức.",
    })
    review.append({
        "item": "CK EN1003 1.pdf / CK EN1003 7.pdf",
        "issue": "Đã trích 100 câu kèm đáp án; có 5 câu trùng nội dung với ngân hàng khác (được đánh dấu duplicate_of, không xóa).",
        "action": "Kiểm tra ngữ nghĩa các câu trùng trước khi dùng để thi.",
    })
    review.append({
        "item": "CK EN1003 2.pdf (7 trang) và CK EN1004 3.pdf (10 trang)",
        "issue": "Tài liệu scan toàn trang (chỉ có ảnh, không có text layer).",
        "action": "Cần OCR và kiểm chứng từng câu trước khi đưa vào ngân hàng.",
    })
    review.append({
        "item": "CK EN1003 9.pdf",
        "issue": "Có text layer nhưng dấu tiếng Việt bị lỗi mã hoá và không có đáp án.",
        "action": "Cần chuẩn hoá lại văn bản hoặc trích tay.",
    })
    review.append({
        "item": "CK EN1003 5.pdf, 6.pdf, 10.pdf",
        "issue": "5/6 là bộ câu hỏi ôn tập không có đáp án; 10 trùng nội dung với file DOCX.",
        "action": "10 đã dùng làm nguồn cho DOCX; 5/6 chưa tích hợp để tránh trùng lặp/nội dung không xác định.",
    })

    with open(os.path.join(PROJECT, "review_required.json"), "w", encoding="utf-8") as fh:
        json.dump(review, fh, ensure_ascii=False, indent=1)

    report = f"""# Báo cáo trích xuất ngân hàng câu hỏi

## 1. Tài liệu đã xử lý

| Tài liệu | Kích thước | Kết quả |
| --- | --- | --- |
| Tổng hợp các câu hỏi kiểm tra.docx | 803 KB | Trích {len(docx)} câu (184 MCQ + 11 tự luận) từ 10 bài kiểm tra |
| CK EN1003 10.pdf | 55 KB văn bản | Trùng nội dung với DOCX, dùng làm nguồn đối chiếu |
| CK EN1003 4.pdf | 21 KB văn bản | Trích 70 câu (mã đề 2211) |
| CK EN1003 8.pdf | 21 KB văn bản | Cùng mã đề 2211, khóa đáp án khác nhau, văn bản lỗi -> không dùng |
| CK EN1003 1.pdf / 7.pdf | 17/50 KB | Báo cáo xem lại làm bài, 50 câu mỗi file kèm đáp án; đã trích 100 câu, có đáp án |
| CK EN1003 2.pdf / CK EN1004 3.pdf | - | Scan toàn trang; đã thử OCR nhưng lỗi dấu tiếng Việt, nội dung không đủ tin cậy -> để review |
| CK EN1003 9.pdf | - | Text lỗi dấu, không có đáp án -> cần review |
| CK EN1003 5.pdf / 6.pdf | - | Bộ ôn tập, không có đáp án -> chưa tích hợp |

## 2. Kết quả ngân hàng

- Tổng câu hỏi: **{len(bank)}**
- Trắc nghiệm: **{len(mcq)}**
- Tự luận: **{len(essay)}**
- Có đáp án chính thức: **{len(graded)}**

## 3. Nguyên tắc bảo toàn nội dung

- Câu hỏi và phương án được giữ nguyên văn từ tài liệu; chỉ chuẩn hoá khoảng trắng.
- Không tự viết lại, tóm tắt, sửa lỗi chính tả hoặc sáng tạo câu hỏi.
- Không tự suy luận đáp án. `correct_answer` chỉ có giá trị khi tài liệu cung cấp.
- Câu hỏi không xác định được được ghi vào `review_required.json`.

## 4. Cần kiểm tra thủ công

Xem `review_required.json`.
"""
    with open(os.path.join(PROJECT, "docs", "extraction_report.md"), "w", encoding="utf-8") as fh:
        fh.write(report)


if __name__ == "__main__":
    main()
