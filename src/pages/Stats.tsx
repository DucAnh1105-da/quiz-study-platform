import { Award, Target, TrendingDown, XCircle } from "lucide-react";
import type { Attempt, Question, QuestionPerformance } from "../types";
import { summarizePerformance } from "../utils/performance";

interface Props {
  questions: Question[];
  records: Record<string, { correct: boolean; date: string }>;
  questionPerformance: Record<string, QuestionPerformance>;
  attempts: Attempt[];
}

export function Stats({ questions, records, questionPerformance, attempts }: Props) {
  const total = questions.filter((q) => q.type === "mcq").length;
  const questionIds = questions.filter((q) => q.type === "mcq").map((q) => q.id);
  const performance = summarizePerformance(questionIds, records, questionPerformance);
  const answered = performance.latestAnswered;

  const topics = Array.from(new Set(questions.map((q) => q.topic)))
    .map((topic) => {
      const qs = questions.filter((q) => q.topic === topic);
      const topicPerformance = summarizePerformance(qs.filter((q) => q.type === "mcq").map((q) => q.id), records, questionPerformance);
      return {
        topic,
        total: qs.length,
        answered: topicPerformance.latestAnswered,
        correct: topicPerformance.latestCorrect,
        attempts: topicPerformance.latestAnswered,
        accuracy: topicPerformance.latestAccuracy,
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
          <span className="chip"><Target size={14} /> {answered}/{total} câu đã có kết quả gần nhất</span>
        </div>
        <div className="card stat">
          <span className="stat-label">Tỷ lệ đúng (kết quả gần nhất)</span>
          <span className="stat-value">{performance.latestAccuracy}%</span>
          <span className="chip"><Award size={14} /> {performance.latestCorrect} đúng · {performance.latestWrong} sai / {performance.latestAnswered} câu đã làm</span>
          <span className="small muted">Hiệu suất mọi lượt: {performance.attemptAccuracy}% ({performance.correctAttempts}/{performance.attempts} lượt đúng)</span>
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
              <tr><th>Chủ đề</th><th>Tổng</th><th>Đã làm</th><th>Đúng gần nhất</th><th>Câu đã làm</th><th>Tỷ lệ gần nhất</th></tr>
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
