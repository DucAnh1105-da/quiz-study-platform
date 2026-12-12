import json, re, os

BASE = os.path.join(os.path.expanduser("~"), "Downloads", "_extracted")
MARK = re.compile(r"The correct answer is:\s*([^\n]+)", re.I)
OPT = re.compile(r"^([a-e])[\.)]\s*(.*)$", re.I | re.S)
# private-use glyphs used by Moodle for correct/incorrect marks
MARK_RE = re.compile(r"[\uE000-\uF8FF\u2714\u2715\u2718\u271c]")
SKIP = re.compile(
    r"^(https?://\S+|\d{1,2}:\d{2}.*|\d{1,2}/\d{1,2}/\d{2,4}.*|Câu hỏi\s*\d*|Question\s*\d*|"
    r"Đúng|Sai|Đạt điểm.*|Điểm.*|Trạng thái.*|Bắt đầu.*|Kết thúc.*|Thời gian.*|"
    r"Mark\s*[\d.,]+\s*out of.*|Correct.*|lms\..*|studocu.*)$",
    re.I,
)


def clean(s):
    return re.sub(r"\s+", " ", s).strip()


def strip_marks(s):
    return MARK_RE.sub("", s).strip()


def norm(s):
    s = strip_marks(s).lower()
    s = re.sub(r"[^\w\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def clean_question(q):
    q = clean(q)
    patterns = [
        r"Kiểm tra trắc nghiệm cá nhân LMS.*?\d{1,2}/17",
        r"Trắc nghiệm về Con người và Môi trường.*?Môn\s*học:\s*\w+\s*\d{1,2}/17",
        r"===== PAGE \d+ =====",
        r"Câu hỏi \d+ Đúng Đạt điểm 1,00 trên 1,00",
        r"Mark \d+[.,]\d+ out of \d+[.,]\d+",
        r"\b\d{1,2}/17\b",
    ]
    for _ in range(4):
        before = q
        for p in patterns:
            q = re.sub(p, " ", q, flags=re.I | re.S)
        q = re.sub(r"\s+", " ", q).strip()
        if q == before:
            break
    return q


def parse(path):
    text = open(path, encoding="utf-8").read()
    marks = list(MARK.finditer(text))
    out = []
    for i, m in enumerate(marks):
        start = marks[i - 1].end() if i else 0
        block = text[start:m.start()]
        lines = [clean(l) for l in block.splitlines()]
        options, order, question, pending = {}, [], "", None
        for ln in lines:
            if not ln:
                continue
            mo = OPT.match(ln)
            if mo and len(mo.group(2).strip()) < 600:
                letter = mo.group(1).upper()
                val = strip_marks(mo.group(2))
                if val:
                    options[letter] = val
                    order.append(letter)
                else:
                    pending = letter
                continue
            if pending:
                options[pending] = strip_marks(ln)
                if pending not in order:
                    order.append(pending)
                pending = None
                continue
            if SKIP.match(ln):
                continue
            if len(question) < 600:
                question = (question + " " + ln).strip()
        answer = strip_marks(m.group(1))
        if i == 0:
            # strip the page header block that precedes the first question
            mm = None
            for mm in re.finditer(r"\(\d+(?:\.\d+)?%\)", question):
                pass
            if mm:
                question = question[mm.end():].strip()
        question = strip_marks(question)
        na = norm(answer)
        question = clean_question(question)
        letter = None
        for l in order:
            if norm(options.get(l, "")) == na:
                letter = l
                break
        if letter is None:
            for l in order:
                ol = norm(options.get(l, ""))
                if ol and (ol in na or na in ol):
                    letter = l
                    break
        out.append({
            "number": i + 1,
            "question": clean(question),
            "options": options,
            "correct_answer": letter,
            "correct_answer_text": answer,
            "options_count": len(order),
        })
    return out


def main():
    all_q = []
    for name, source in [("CK EN1003 1.txt", "CK EN1003 1.pdf"), ("CK EN1003 7.txt", "CK EN1003 7.pdf")]:
        qs = parse(os.path.join(BASE, name))
        for q in qs:
            q["source"] = source
        all_q.extend(qs)
        ok = sum(1 for q in qs if q["correct_answer"])
        print(name, "parsed:", len(qs), "answer resolved:", ok,
              "with 4 options:", sum(1 for q in qs if q["options_count"] == 4))
        for q in qs[:2]:
            print(json.dumps(q, ensure_ascii=False, indent=1)[:700])
    with open(os.path.join(BASE, "reviews_parsed.json"), "w", encoding="utf-8") as fh:
        json.dump(all_q, fh, ensure_ascii=False, indent=1)
    print("total:", len(all_q), "graded:", sum(1 for q in all_q if q["correct_answer"]))


if __name__ == "__main__":
    main()
