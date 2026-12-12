import json, re, os

BASE = os.path.join(os.path.expanduser("~"), "Downloads", "_extracted")
CHECK = re.compile(r"[\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714]", re.I)


def clean(s):
    return re.sub(r"\s+", " ", s).strip()


def strip_check(s):
    return re.sub(r"[\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714\u2714]", "", s).strip()


def parse(path):
    text = open(path, encoding="utf-8").read()
    parts = re.split(r"The correct answer is:\s*", text, flags=re.I)
    out = []
    for i in range(1, len(parts)):
        lines = [clean(l) for l in parts[i].splitlines()]
        # answer = first non-empty line that is not an option letter
        answer, rest, started = "", [], False
        for ln in lines:
            if not started:
                if ln and not re.match(r"^[a-e][\.)]\s", ln, re.I):
                    answer = ln
                    started = True
                    continue
            rest.append(ln)
        options, order, question, pending = {}, [], "", None
        for ln in rest:
            if not ln:
                continue
            mo = re.match(r"^([a-e])[\.)]\s*(.*)$", ln, re.I)
            if mo and len(mo.group(2)) < 500:
                letter = mo.group(1).upper()
                val = strip_check(mo.group(2))
                if val:
                    options[letter] = val
                    order.append(letter)
                else:
                    pending = letter
                continue
            if pending:
                options[pending] = strip_check(ln)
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
            if len(question) < 500:
                question = (question + " " + ln).strip()
        letter = None
        for l in order:
            if options.get(l, "").strip().lower() == answer.strip().lower():
                letter = l
                break
        out.append({"number": i, "question": question, "options": options,
                    "correct_answer": letter, "correct_answer_text": answer})
    return out


for name in ["CK EN1003 7.txt", "CK EN1003 1.txt"]:
    qs = parse(os.path.join(BASE, name))
    print("=====", name, len(qs))
    for q in qs[:4]:
        print(json.dumps(q, ensure_ascii=False, indent=1)[:700])
