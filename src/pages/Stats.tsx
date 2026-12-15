import { Award, Target, TrendingDown, XCircle } from "lucide-react";
import type { Attempt, Question, QuestionPerformance } from "../types";

interface Props {
  questions: Question[];
  records: Record<string, { correct: boolean; date: string }>;
  questionPerformance: Record<string, QuestionPerformance>;
  attempts: Attempt[];
}

export function Stats({ questions, records, questionPerformance, attempts }: Props) {
  const total = questions.filter((q) => q.type === "mcq").length;
  const legacyIds = Object.keys(records).filter((id) => !questionPerformance[id]);
  const responseCount = Object.values(questionPerformance).reduce((sum, p) => sum + p.attempts, 0) + legacyIds.length;
  const correct = Object.values(questionPerformance).reduce((sum, p) => sum + p.correct, 0) + legacyIds.filter((id) => records[id]?.correct).length;
  const wrong = Object.values(questionPerformance).reduce((sum, p) => sum + p.wrong, 0) + legacyIds.filter((id) => !records[id]?.correct).length;
  const answered = new Set([...Object.keys(records), ...Object.keys(questionPerformance)]).size;
  const accuracy = responseCount ? Math.round((correct / responseCount) * 10000) / 100 : 0;

  const topics = Array.from(new Set(questions.map((q) => q.topic)))
    .map((topic) => {
      const qs = questions.filter((q) => q.topic === topic);
      const totals = qs.reduce((sum, q) => {
        const p = questionPerformance[q.id];
        if (p) return { attempts: sum.attempts + p.attempts, correct: sum.correct + p.correct };
        const legacy = records[q.id];
        return legacy ? { attempts: sum.attempts + 1, correct: sum.correct + (legacy.correct ? 1 : 0) } : sum;
      }, { attempts: 0, correct: 0 });
      return {
        topic,
        total: qs.length,
        answered: qs.filter((q) => questionPerformance[q.id] || records[q.id]).length,
        correct: totals.correct,
        attempts: totals.attempts,
        accuracy: totals.attempts ? Math.round((totals.correct / totals.attempts) * 10000) / 100 : 0,
      };
    })
    .sort((a, b) => b.total - a.total);

  const missed = questions
    .map((q) => {
      const p = questionPerformance[q.id];
      const legacy = records[q.id];
      const attempts = p?.attempts ?? (legacy ? 1 : 0);
      const wrongAttempts = p?.wrong ?? (legacy && !legacy.correct ? 1 : 0);
      return { question: q, attempts, wrongAttempts, accuracy: attempts ? (attempts - wrongAttempts) / attempts : 0 };
    })
    .filter((item) => item.wrongAttempts > 0)
    .sort((a, b) => b.wrongAttempts - a.wrongAttempts || a.accuracy - b.accuracy)
    .slice(0, 10);

  return (
    <div className="grid">
      <div className="cols-4">
        <div className="card stat">
          <span className="stat-label">Câu trắc nghiệm đã làm</span>
          <span className="stat-value">{answered}</span>
          <span className="chip"><Target size={14} /> {answered}/{total} câu · {responseCount} lượt</span>
        </div>
        <div className="card stat">
          <span className="stat-label">Tỷ lệ trả lời đúng</span>
          <span className="stat-value">{accuracy}%</span>
          <span className="chip"><Award size={14} /> {correct} đúng · {wrong} sai / {responseCount} lượt trả lời</span>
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
              <tr><th>Chủ đề</th><th>Tổng</th><th>Đã làm</th><th>Đúng</th><th>Lượt trả lời</th><th>Chính xác</th></tr>
            </thead>
            <tbody>
              {topics.map((t) => (
                <tr key={t.topic}>
                  <td>{t.topic}</td>
                  <td>{t.total}</td>
                  <td>{t.answered}</td>
                  <td>{t.correct}</td>
                  <td>{t.attempts}</td>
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
          <h2>Câu hỏi sai nhiều nhất</h2>
          {missed.length === 0 ? (
            <div className="empty" style={{ padding: 24 }}>Chưa có câu nào bị sai.</div>
          ) : (
            <div className="question-list">
              {missed.map((q) => (
                <div key={q.question.id} className="review-item" style={{ padding: 12, borderBottom: "1px solid var(--border)" }}>
                  <div className="between small muted"><span>{q.question.id} · {q.question.topic}</span><strong>{q.wrongAttempts}/{q.attempts} lượt sai</strong></div>
                  <p className="small" style={{ margin: "4px 0 0", fontWeight: 600 }}>{q.question.question}</p>
                  <div className="small muted">{Math.round(q.accuracy * 100)}% đúng</div>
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
