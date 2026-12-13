import { Award, Target, TrendingDown, XCircle } from "lucide-react";
import type { Attempt, Question } from "../types";

interface Props {
  questions: Question[];
  records: Record<string, { correct: boolean; date: string }>;
  attempts: Attempt[];
}

export function Stats({ questions, records, attempts }: Props) {
  const total = questions.filter((q) => q.type === "mcq").length;
  const answered = Object.keys(records).length;
  const correct = Object.values(records).filter((r) => r.correct).length;
  const accuracy = answered ? Math.round((correct / answered) * 1000) / 100 : 0;

  const topics = Array.from(new Set(questions.map((q) => q.topic)))
    .map((topic) => {
      const qs = questions.filter((q) => q.topic === topic);
      const recs = qs.filter((q) => records[q.id]);
      const ok = recs.filter((q) => records[q.id]?.correct).length;
      return {
        topic,
        total: qs.length,
        answered: recs.length,
        correct: ok,
        accuracy: recs.length ? Math.round((ok / recs.length) * 1000) / 100 : 0,
      };
    })
    .sort((a, b) => b.total - a.total);

  const missed = Object.entries(records)
    .filter(([, r]) => !r.correct)
    .map(([id]) => questions.find((q) => q.id === id))
    .filter((q): q is Question => Boolean(q))
    .slice(0, 10);

  return (
    <div className="grid">
      <div className="cols-4">
        <div className="card stat">
          <span className="stat-label">Câu trắc nghiệm đã làm</span>
          <span className="stat-value">{answered}</span>
          <span className="chip"><Target size={14} /> / {total}</span>
        </div>
        <div className="card stat">
          <span className="stat-label">Tỷ lệ chính xác</span>
          <span className="stat-value">{accuracy}%</span>
          <span className="chip"><Award size={14} /> {correct} đúng</span>
        </div>
        <div className="card stat">
          <span className="stat-label">Số bài kiểm tra</span>
          <span className="stat-value">{attempts.length}</span>
          <span className="chip"><TrendingDown size={14} /> {attempts.filter((a) => a.score !== null).length} có điểm</span>
        </div>
        <div className="card stat">
          <span className="stat-label">Câu thường sai</span>
          <span className="stat-value">{missed.length}</span>
          <span className="chip"><XCircle size={14} /> xem lại</span>
        </div>
      </div>

      <div className="card">
        <h2>Hiệu quả theo chủ đề</h2>
        <div className="table-wrap" style={{ marginTop: 10 }}>
          <table>
            <thead>
              <tr><th>Chủ đề</th><th>Tổng</th><th>Đã làm</th><th>Đúng</th><th>Chính xác</th></tr>
            </thead>
            <tbody>
              {topics.map((t) => (
                <tr key={t.topic}>
                  <td>{t.topic}</td>
                  <td>{t.total}</td>
                  <td>{t.answered}</td>
                  <td>{t.correct}</td>
                  <td>
                    <div className="flex">
                      <div className="bar grow"><span style={{ width: `${t.answered ? (t.accuracy / 100) * 100 : 0}%` }} /></div>
                      <span className="small muted nowrap">{t.answered ? `${t.accuracy}%` : "—"}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="cols-2">
        <div className="card">
          <h2>Câu hỏi thường trả lời sai</h2>
          {missed.length === 0 ? (
            <div className="empty" style={{ padding: 24 }}>Chưa có câu nào bị sai.</div>
          ) : (
            <div className="question-list">
              {missed.map((q) => (
                <div key={q.id} className="review-item" style={{ padding: 12, borderBottom: "1px solid var(--border)" }}>
                  <div className="small muted">{q.id} · {q.topic}</div>
                  <p className="small" style={{ margin: "4px 0 0", fontWeight: 600 }}>{q.question}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2>Lịch sử bài kiểm tra</h2>
          {attempts.length === 0 ? (
            <div className="empty" style={{ padding: 24 }}>Chưa có bài kiểm tra nào.</div>
          ) : (
            <div className="grid" style={{ gap: 10 }}>
              {[...attempts].reverse().map((a) => (
                <div key={a.id} className="stat-box" style={{ textAlign: "left" }}>
                  <div className="between small">
                    <span>{new Date(a.date).toLocaleString("vi-VN")}</span>
                    <span className="muted">{a.topic}</span>
                  </div>
                  <div className="between" style={{ marginTop: 6 }}>
                    <span className="small">{a.correct} đúng · {a.wrong} sai · {a.unanswered} chưa trả lời · {a.ungraded} chưa có đáp án</span>
                    <span className="chip accent">{a.score !== null ? `${a.score}/10` : "Chưa chấm"}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
