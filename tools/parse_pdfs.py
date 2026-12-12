"""Parse the PDF-derived question sets.

Two layouts are supported:
  * exam sheets: "Câu N (...) - question" followed by "A. ..." options
  * quiz review exports: question, options a./b./c./d., "The correct answer is: ..."

Text is kept verbatim (whitespace collapsed only).
"""
import json
import re
import os

BASE = os.path.join(os.path.expanduser("~"), "Downloads", "_extracted")

Q_HEAD = re.compile(r"^\s*(?:Câu\s*)?(\d{1,3})\s*(?:\([^)]*\))?\s*[-–:]\s*(.+?)\s*$")
Q_HEAD_SIMPLE = re.compile(r"^\s*(?:Câu\s*)?(\d{1,3})\s*[\.\-:]\s+(\S.*)$")
Q_HEAD_EN = re.compile(r"^\s*Question\s*(\d{1,3})\s*$", re.I)
OPT = re.compile(r"^\s*([A-Ea-e])[\.)]\s+(.+)$")
CORRECT = re.compile(r"^The correct answer is:\s*(.+?)\s*$", re.I)


def clean(s):
    return re.sub(r"\s+", " ", s).strip()


def parse_exam(path):
    lines = [clean(l) for l in open(path, encoding="utf-8").read().splitlines()]
    questions, cur, opts = [], None, {}
    for ln in lines:
        if not ln:
            continue
        m = Q_HEAD.match(ln) or Q_HEAD_SIMPLE.match(ln)
        if m and len(ln) < 500:
            if cur:
                questions.append(cur)
            cur = {"number": int(m.group(1)), "question": clean(m.group(2)), "options": {}}
            continue
        mo = OPT.match(ln)
        if cur and mo:
            letter = mo.group(1).upper()
            if letter not in cur["options"]:
                cur["options"][letter] = clean(mo.group(2))
            continue
        if cur is not None and len(ln) < 400 and not ln.lower().startswith(("mã đề", "thời lượng", "ghi chú")):
            # continuation of the question stem (wrapped line)
            if cur["question"] and len(cur["question"]) < 400:
                cur["question"] = clean(cur["question"] + " " + ln)
    if cur:
        questions.append(cur)
    return [q for q in questions if q["options"]]


def parse_review(path):
    lines = [clean(l) for l in open(path, encoding="utf-8").read().splitlines()]
    questions, cur, opts, answer = [], None, {}, None
    for ln in lines:
        if not ln:
            continue
        me = Q_HEAD_EN.match(ln)
        if me:
            if cur:
                cur["correct_answer"] = answer
                questions.append(cur)
            cur = {"number": int(me.group(1)), "question": "", "options": {}}
            answer = None
            continue
        if re.match(r"^(Correct|Mark)\b", ln, re.I):
            continue
        m = Q_HEAD_SIMPLE.match(ln)
        if m and len(ln) < 500 and not re.match(r"^[a-e][\.)]\s", ln):
            if cur:
                cur["options"] = opts
                cur["correct_answer"] = answer
                questions.append(cur)
            cur = {"number": int(m.group(1)), "question": clean(m.group(2)), "options": {}}
            opts, answer = {}, None
            continue
        mc = CORRECT.match(ln)
        if mc:
            answer = clean(mc.group(1))
            continue
        mo = OPT.match(ln)
        if cur and mo:
            letter = mo.group(1).upper()
            if letter not in cur["options"]:
                cur["options"][letter] = clean(mo.group(2))
            continue
        if cur is not None and len(ln) < 400:
            if cur["question"] and not re.match(r"^[a-e][\.)]\s", ln):
                cur["question"] = clean(cur["question"] + " " + ln)
    if cur:
        cur["options"] = opts
        cur["correct_answer"] = answer
        questions.append(cur)
    return [q for q in questions if q["options"]]


def parse_review_blocks(path):
    """Parse quiz review exports by splitting on 'The correct answer is:'."""
    text = open(path, encoding="utf-8").read()
    marks = list(re.finditer(r"The correct answer is:\s*(.+?)(?=\n|$)", text, re.I | re.S))
    header_re = re.compile(
        r"^(https?://\S+|\d{1,2}:\d{2}\s*\d{1,2}/\d{1,2}/\d{2,4}|\d{1,2}/\d{1,2}/\d{2,4},"
        r"|Câu hỏi\s*\d*|Question\s*\d*|Đúng|Sai|Đạt điểm.*|Điểm.*|Trạng thái.*|Bắt đầu.*|"
        r"Kết thúc.*|Thời gian.*|lms\..*|studocu.*)$",
        re.I,
    )
    questions = []
    for idx, m in enumerate(marks):
        start = marks[idx - 1].start() if idx else 0
        block = text[start:m.start()]
        lines = [clean(l) for l in block.splitlines()]
        if idx == 0:
            lines = [l for l in lines if l and not header_re.match(l)]
        options, order, question, pending = {}, [], "", None
        for ln in lines:
            if not ln:
                continue
            mo = re.match(r"^([a-e])[\.)]\s*(.*)$", ln, re.I)
            if mo and len(mo.group(2)) < 400:
                letter = mo.group(1).upper()
                if mo.group(2):
                    options.setdefault(letter, clean(mo.group(2)))
                    if letter not in order:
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
            if re.match(r"^(Câu hỏi|Question)\s*\d*\s*$", ln, re.I):
                continue
            if re.match(r"^(Đúng|Sai|Đạt điểm)\b", ln, re.I):
                continue
            if re.match(r"^\d{1,2}\/\d+$", ln):
                continue
            if len(question) < 400:
                question = (question + " " + ln).strip()
        correct = clean(m.group(1))
        letter = None
        for l in order:
            if options.get(l, "").lower() == correct.lower():
                letter = l
                break
        questions.append({
            "number": idx + 1,
            "question": question,
            "options": options,
            "correct_answer": letter,
            "correct_answer_text": correct,
        })
    return questions


def main():
    out = {}
    for name in ["CK EN1003 1.txt", "CK EN1003 7.txt"]:
        qs = parse_review_blocks(os.path.join(BASE, name))
        out[name] = qs
        print(name, "review questions:", len(qs))
    for name in ["CK EN1003 4.txt", "CK EN1003 8.txt"]:
        qs = parse_exam(os.path.join(BASE, name))
        out[name] = qs
        print(name, "exam questions:", len(qs))

    for name, qs in out.items():
        print("\n=====", name)
        for q in qs[:3]:
            print(json.dumps(q, ensure_ascii=False, indent=1)[:600])
    with open(os.path.join(BASE, "pdf_parsed.json"), "w", encoding="utf-8") as fh:
        json.dump(out, fh, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
