import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock3, RotateCcw, ShieldAlert, XCircle } from "lucide-react";
import type { Attempt, ExamItem, Question } from "../types";
import { buildExam, gradeExam } from "../utils/quiz";
import { QuestionView } from "../components/QuestionView";

type Mode = "setup" | "exam" | "result";

interface Props {
  questions: Question[];
  onFinish: (attempt: Attempt, results: { id: string; correct: boolean }[]) => void;
  onCancel: () => void;
}

export function Exam({ questions, onFinish, onCancel }: Props) {
  const topics = useMemo(() => ["all", ...Array.from(new Set(questions.map((q) => q.topic)))], [questions]);
  const verifiedCount = questions.filter((q) => q.type === "mcq" && q.correct_answer && q.verified).length;
  const provisionalCount = questions.filter((q) => q.type === "mcq" && q.correct_answer && !q.verified).length;
  const [mode, setMode] = useState<Mode>("setup");
  const [topic, setTopic] = useState("all");
  const [count, setCount] = useState(10);
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleOptions, setShuffleOptions] = useState(true);
  const [minutes, setMinutes] = useState(10);

  const [items, setItems] = useState<ExamItem[]>([]);
  const [answers, setAnswers] = useState<Record<number, number | null>>({});
  const [index, setIndex] = useState(0);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof gradeExam> | null>(null);

  const start = (retryIds?: string[]) => {
    const mcqQuestions = questions.filter((q) => q.type === "mcq");
    const pool = retryIds?.length
      ? mcqQuestions.filter((q) => retryIds.includes(q.id))
      : topic === "all"
        ? mcqQuestions
        : mcqQuestions.filter((q) => q.topic === topic);
    const n = retryIds?.length ?? (count > 0 && count < pool.length ? count : pool.length);
    const built = buildExam(pool, n, shuffleOptions, retryIds?.length ? true : shuffleQuestions);
    setItems(built);
    setAnswers({});
    setIndex(0);
    setSubmitted(false);
    setResult(null);
    setEndsAt(Date.now() + minutes * 60 * 1000);
    setMode("exam");
  };

  const submit = () => {
    if (mode !== "exam" || submitted) return;
    setSubmitted(true);
    const graded = gradeExam(items, answers);
    setResult(graded);
    setMode("result");
    const attempt: Attempt = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      mode: "exam",
      topic: topic === "all" ? "Toàn bộ ngân hàng" : topic,
      total: items.length,
      correct: graded.correct,
      wrong: graded.wrong,
      unanswered: graded.unanswered,
      ungraded: graded.ungraded,
      score: graded.score,
      date: new Date().toISOString(),
      wrongIds: graded.wrongIds,
    };
    const results = items.flatMap((item, i) => {
      if (item.question.type !== "mcq" || !item.question.correct_answer || item.correctIndex < 0) return [];
      const selected = answers[i];
      if (selected === null || selected === undefined) return [];
      return [{ id: item.question.id, correct: selected === item.correctIndex }];
    });
    onFinish(attempt, results);
  };

  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (mode !== "exam") return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [mode]);

  useEffect(() => {
    if (mode === "exam" && endsAt && now >= endsAt && !submitted) submit();
  }, [mode, endsAt, now, submitted, answers, items]);

  const remaining = endsAt ? Math.max(0, Math.ceil((endsAt - now) / 1000)) : 0;
  const answeredCount = useMemo(
    () => Object.values(answers).filter((v) => v !== null && v !== undefined).length,
    [answers],
  );

  if (mode === "setup") {
    return (
      <div className="card" style={{ maxWidth: 720 }}>
        <h2>Tạo bài kiểm tra</h2>
        <p className="small muted">
          Chọn chủ đề, số lượng câu hỏi và cài đặt trộn. Hệ thống chỉ tính điểm với đáp án đã được xác minh.
        </p>
        <div className="feedback neutral" style={{ marginTop: 12 }}>
          <strong>Lưu ý về dữ liệu</strong>
          Hiện có {verifiedCount} câu trắc nghiệm đã xác minh được chấm tự động và {provisionalCount} câu có đáp án tham khảo chưa xác minh. Đề kiểm tra chỉ sử dụng câu hỏi trắc nghiệm.
        </div>

        <div className="grid" style={{ marginTop: 18 }}>
          <label className="small">
            Chủ đề
            <select className="select" style={{ width: "100%", marginTop: 6 }} value={topic} onChange={(e) => setTopic(e.target.value)}>
              {topics.map((t) => (
                <option key={t} value={t}>{t === "all" ? "Toàn bộ ngân hàng" : t}</option>
              ))}
            </select>
          </label>

          <label className="small">
            Số câu hỏi
            <select className="select" style={{ width: "100%", marginTop: 6 }} value={count} onChange={(e) => setCount(Number(e.target.value))}>
              {[10, 15, 20, 30, 40, 50, questions.length].map((n) => (
                <option key={n} value={n}>{n}{n === questions.length ? " (tất cả)" : ""}</option>
              ))}
            </select>
          </label>

          <label className="small">
            Thời gian (phút)
            <select className="select" style={{ width: "100%", marginTop: 6 }} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
              {[5, 10, 15, 20, 30, 45, 60].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex" style={{ marginTop: 16, gap: 18 }}>
          <label className="small flex">
            <input type="checkbox" checked={shuffleQuestions} onChange={(e) => setShuffleQuestions(e.target.checked)} />
            Trộn thứ tự câu hỏi
          </label>
          <label className="small flex">
            <input type="checkbox" checked={shuffleOptions} onChange={(e) => setShuffleOptions(e.target.checked)} />
            Trộn thứ tự phương án
          </label>
        </div>

        <div className="flex between" style={{ marginTop: 20 }}>
          <button type="button" className="btn ghost" onClick={onCancel}>Hủy</button>
          <button type="button" className="btn primary" onClick={() => start()}>
            <ShieldAlert size={16} /> Bắt đầu kiểm tra
          </button>
        </div>
      </div>
    );
  }

  if (mode === "result" && result) {
    const wrongItems = items.filter((_, i) => result.wrongIds.includes(items[i].question.id));
    return (
      <div className="grid">
        <div className="card result-hero">
          <div className="result-score">{`${result.correct}/${items.length}`}</div>
          <p className="small muted">Số câu đúng / tổng số câu trong đề</p>
          <p className="muted">
            {result.graded > 0
              ? `${result.correct} đúng · ${result.wrong} sai · ${result.unanswered} chưa trả lời · ${result.ungraded} chưa được xác minh/không chấm`
              : "Bài này không có câu nào có đáp án đã xác minh để chấm."}
          </p>
          <div className="flex" style={{ justifyContent: "center", marginTop: 16 }}>
            <button type="button" className="btn secondary" onClick={() => onCancel()}>Quay lại</button>
            <button
              type="button"
              className="btn primary"
              onClick={() => start(wrongItems.map((i) => i.question.id))}
              disabled={wrongItems.length === 0}
            >
              <RotateCcw size={16} /> Làm lại các câu sai ({wrongItems.length})
            </button>
          </div>
        </div>

        <div className="result-grid">
          <div className="stat-box"><div className="v">{result.correct}</div><div className="k">Đúng</div></div>
          <div className="stat-box"><div className="v">{result.wrong}</div><div className="k">Sai</div></div>
          <div className="stat-box"><div className="v">{result.unanswered}</div><div className="k">Chưa trả lời</div></div>
          <div className="stat-box"><div className="v">{result.ungraded}</div><div className="k">Chưa xác minh / không chấm</div></div>
        </div>

        <div className="card">
          <h2>Xem lại các câu trả lời</h2>
          {items.length === 0 && <p className="muted">Không có câu hỏi.</p>}
          {items.map((item, i) => {
            const selected = answers[i];
            const selectedKey = selected !== null && selected !== undefined ? item.order[selected] : null;
            const isWrong = result.wrongIds.includes(item.question.id);
            const isUnanswered = selected === null || selected === undefined;
            const isUngraded = item.question.type !== "mcq" || !item.question.correct_answer || !item.question.verified;
            return (
              <div className="review-item" key={item.question.id}>
                <div className="flex between small">
                  <span className="q-badge">{item.question.id}</span>
                  {isUngraded ? (
                    <span className="q-badge pending">Chưa chấm được</span>
                  ) : isUnanswered ? (
                    <span className="q-badge pending">Chưa trả lời</span>
                  ) : isWrong ? (
                    <span className="q-badge wrong"><XCircle size={14} /> Sai</span>
                  ) : (
                    <span className="q-badge correct"><CheckCircle2 size={14} /> Đúng</span>
                  )}
                </div>
                <p className="q-text">{item.question.question}</p>
                {item.question.type === "mcq" ? (
                  <QuestionView
                    question={item.question}
                    order={item.order}
                    selected={selectedKey}
                    showFeedback={!isUngraded}
                    review={!isUngraded}
                  />
                ) : (
                  <div className="feedback neutral">
                    <strong>Đáp án tham khảo</strong>
                    {item.question.correct_answer ?? "Chưa có nội dung trả lời tham khảo."}
                  </div>
                )}
                {item.question.correct_answer && !item.question.verified && (
                  <div className="feedback neutral">
                    <strong>Đáp án tham khảo: {item.question.correct_answer} — chưa xác minh</strong>
                    {item.question.explanation ?? "Không tính câu này vào điểm số."}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const current = items[index];
  if (!current) return <div className="card empty">Bài kiểm tra không có câu hỏi.</div>;

  return (
    <div className="grid">
      <div className="card">
        <div className="between small muted" style={{ marginBottom: 10 }}>
          <span className="flex"><Clock3 size={16} /> {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")} · Câu {index + 1}/{items.length}</span>
          <span>Đã trả lời {answeredCount}/{items.length}</span>
        </div>
        <div className="progress">
          <span style={{ width: `${(answeredCount / items.length) * 100}%` }} />
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <p className="q-text" style={{ fontSize: "1.08rem" }}>{current.question.question}</p>
        <QuestionView
          question={current.question}
          order={current.order}
          selected={answers[index] !== undefined && answers[index] !== null ? current.order[answers[index]] : null}
          onSelect={(key) => {
            const idx = current.order.indexOf(key);
            setAnswers((prev) => ({ ...prev, [index]: idx }));
          }}
          disabled={submitted}
        />
      </div>

      <div className="flex between" style={{ marginTop: 16 }}>
        <button type="button" className="btn secondary" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0}>
          Câu trước
        </button>
        <div className="flex">
          <button type="button" className="btn ghost" onClick={onCancel}>Thoát</button>
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              if (Object.keys(answers).length < items.length && !window.confirm("Bạn còn câu chưa trả lời. Nộp bài ngay?")) return;
              submit();
            }}
          >
            Nộp bài
          </button>
          <button type="button" className="btn secondary" onClick={() => setIndex((i) => Math.min(items.length - 1, i + 1))} disabled={index === items.length - 1}>
            Câu tiếp theo
          </button>
        </div>
      </div>
    </div>
  );
}
