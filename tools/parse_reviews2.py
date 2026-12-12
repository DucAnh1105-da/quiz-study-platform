import json, re, os

BASE = os.path.join(os.path.expanduser("~"), "Downloads", "_extracted")
MARK = re.compile(r"The correct answer is:\s*([^\n]+)", re.I)
OPT = re.compile(r"^([a-e])[\.)]\s*(.*)$", re.I | re.S)
SKIP = re.compile(
    r"^(https?://\S+|\d{1,2}:\d{2}.*|\d{1,2}/\d{1,2}/\d{2,4}.*|Câu hỏi\s*\d*|Question\s*\d*|"
    r"Đúng|Sai|Đạt điểm.*|Điểm.*|Trạng thái.*|Bắt đầu.*|Kết thúc.*|Thời gian.*|lms\..*|studocu.*)$",
    re.I,
)


def clean(s):
    return re.sub(r"\s+", " ", s).strip()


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
                val = mo.group(2).strip()
                if val:
                    options[letter] = val
                    order.append(letter)
                else:
                    pending = letter
                continue
            if pending:
                options[pending] = ln
                if pending not in order:
                    order.append(pending)
                pending = None
                continue
            if SKIP.match(ln):
                continue
            if len(question) < 600:
                question = (question + " " + ln).strip()
        answer = clean(m.group(1))
        letter = None
        for l in order:
            if options.get(l, "").strip().lower() == answer.lower():
                letter = l
                break
        out.append({"number": i + 1, "question": question, "options": options,
                    "correct_answer": letter, "correct_answer_text": answer})
    return out


for name in ["CK EN1003 7.txt", "CK EN1003 1.txt"]:
    qs = parse(os.path.join(BASE, name))
    print("=====", name, len(qs))
    for q in qs[:3]:
        print(json.dumps(q, ensure_ascii=False, indent=1)[:800])
