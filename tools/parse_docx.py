"""Parse the compiled question document (Tổng hợp các câu hỏi kiểm tra.docx).

Keeps question/option text verbatim. Options may live in separate paragraphs or
inside a single paragraph separated by newlines. Questions without options are
kept as type "essay" (open-ended) with an empty options map.
"""
import json
import re
import docx

SRC = "Downloads/Tổng hợp các câu hỏi kiểm tra.docx"

OPTION_RE = re.compile(r"^\s*([A-D])[\.)]\s+(.*)$")
Q_RE = re.compile(r"^\s*(?:Câu\s*)?(\d{1,3})\s*[\./)]\s*(.+)$", re.I | re.U)
Q_RE_CAU = re.compile(r"^\s*Câu\s*(\d{1,3})\s*[\.:]\s*(.+)$", re.I | re.U)
EXAM_RE = re.compile(r"(?:Bai|Bài)\s+kiểm\s+tra\s+số?\s*(\d+)", re.I | re.U)


def split_options(text):
    """Return list of (letter, text) for lines that start with A./B./C./D."""
    out = []
    for line in text.split("\n"):
        m = OPTION_RE.match(line)
        if m:
            out.append((m.group(1), m.group(2).strip()))
    return out


def main():
    d = docx.Document(SRC)
    paras = [p.text for p in d.paragraphs]

    questions = []
    current_exam = None
    i = 0
    n = len(paras)
    pending = None  # dict being built

    def flush():
        nonlocal pending
        if pending is not None:
            questions.append(pending)
            pending = None

    while i < n:
        raw = paras[i]
        line = raw.strip()
        if not line:
            i += 1
            continue

        m = EXAM_RE.search(line)
        if m and len(line) < 120:
            flush()
            current_exam = int(m.group(1))
            i += 1
            continue

        # new question?
        mq = Q_RE_CAU.match(line) or Q_RE.match(line)
        # avoid treating option lines or stray numbers as questions
        looks_like_option = bool(OPTION_RE.match(line))
        if mq and not looks_like_option and len(line) < 400:
            flush()
            qnum = int(mq.group(1))
            qtext = mq.group(2).strip()
            pending = {
                "number": qnum,
                "exam": current_exam,
                "question": qtext,
                "options": {},
                "option_lines": [],
            }
            i += 1
            # collect following option paragraphs / inline options
            while i < n:
                nxt = paras[i]
                s = nxt.strip()
                if not s:
                    i += 1
                    continue
                if EXAM_RE.search(s) and len(s) < 120:
                    break
                if Q_RE_CAU.match(s) or Q_RE.match(s):
                    if not OPTION_RE.match(s):
                        break
                opts = split_options(s)
                if opts:
                    # merge: a paragraph may contain several options
                    for letter, text in opts:
                        if letter not in pending["options"]:
                            pending["options"][letter] = text
                    i += 1
                    continue
                # not an option and not a question -> end of question
                break
            continue

        # a paragraph that is purely options but arrived without a question (rare)
        if split_options(line):
            if pending is None:
                pending = {"number": None, "exam": current_exam, "question": "",
                           "options": {}, "option_lines": []}
            for letter, text in split_options(line):
                if letter not in pending["options"]:
                    pending["options"][letter] = text
            i += 1
            continue

        # unknown content: ignore headers/blank/artifacts
        i += 1

    flush()

    # normalise: drop empty questions, keep essays
    out = []
    for q in questions:
        if not q["question"].strip():
            continue
        opts = q["options"]
        out.append({
            "number": q["number"],
            "exam": q["exam"],
            "question": q["question"].strip(),
            "options": opts,
            "type": "mcq" if opts else "essay",
        })

    print("questions:", len(out))
    print("mcq:", sum(1 for q in out if q["type"] == "mcq"))
    print("essay:", sum(1 for q in out if q["type"] == "essay"))
    exams = {}
    for q in out:
        exams[q["exam"]] = exams.get(q["exam"], 0) + 1
    print("per exam:", exams)

    for q in out[:6]:
        print(json.dumps(q, ensure_ascii=False, indent=1))
    print("--- last ---")
    print(json.dumps(out[-3:], ensure_ascii=False, indent=1))

    with open("Downloads/_extracted/docx_parsed.json", "w", encoding="utf-8") as fh:
        json.dump(out, fh, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
