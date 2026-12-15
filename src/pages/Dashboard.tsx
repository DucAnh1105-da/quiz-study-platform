import { ArrowRight, BookOpenCheck, CheckCircle2, Clock3, Flame, Target } from "lucide-react";
import type { Attempt, Question, QuestionPerformance } from "../types";
import { topicStats } from "../utils/quiz";

interface Props {
  questions: Question[];
  records: Record<string, { correct: boolean; date: string }>;
  questionPerformance: Record<string, QuestionPerformance>;
  attempts: Attempt[];
  onNavigate: (v: "bank" | "exam" | "stats" | "practice") => void;
  onQuickPractice: () => void;
}

export function Dashboard({ questions, records, questionPerformance, attempts, onNavigate, onQuickPractice }: Props) {
  const total = questions.length;
  const gradableTotal = questions.filter((q) => q.type === "mcq").length;
  const legacyIds = Object.keys(records).filter((id) => !questionPerformance[id]);
  const responseCount = Object.values(questionPerformance).reduce((sum, p) => sum + p.attempts, 0) + legacyIds.length;
  const correct = Object.values(questionPerformance).reduce((sum, p) => sum + p.correct, 0) + legacyIds.filter((id) => records[id]?.correct).length;
  const wrong = Object.values(questionPerformance).reduce((sum, p) => sum + p.wrong, 0) + legacyIds.filter((id) => !records[id]?.correct).length;
  const answered = new Set([...Object.keys(records), ...Object.keys(questionPerformance)]).size;
  const accuracy = responseCount ? Math.round((correct / responseCount) * 10000) / 100 : 0;
  const progress = gradableTotal ? (answered / gradableTotal) * 100 : 0;
  const topics = topicStats(questions);
  const graded = questions.filter((q) => q.type === "mcq" && q.correct_answer && q.verified).length;
  const provisional = questions.filter((q) => q.type === "mcq" && q.correct_answer && !q.verified).length;

  return (
    <div className="grid">
      <div className="cols-4">
        <div className="card stat">
          <span className="stat-label">Tổng số câu hỏi</span>
          <span className="stat-value">{total}</span>
          <span className="chip"><BookOpenCheck size={14} /> {questions.filter((q) => q.type === "mcq").length} trắc nghiệm</span>
        </div>
        <div className="card stat">
          <span className="stat-label">Đã trả lời</span>
          <span className="stat-value">{answered}</span>
          <span className="chip"><Target size={14} /> {Math.round(progress)}% câu trắc nghiệm</span>
        </div>
        <div className="card stat">
          <span className="stat-label">Tỷ lệ trả lời đúng</span>
          <span className="stat-value">{accuracy}%</span>
          <span className="chip"><CheckCircle2 size={14} /> {correct}/{responseCount} câu trả lời đúng</span><span className="small muted">Tính trên tất cả lượt đã được chấm</span>
        </div>
        <div className="card stat">
          <span className="stat-label">Đã xác minh, có thể chấm</span>
          <span className="stat-value">{graded}</span>
          <span className="chip"><Clock3 size={14} /> {provisional} đáp án tham khảo chưa xác minh</span>
        </div>
      </div>

      <div className="card">
        <div className="between">
          <h2>Tiến độ ôn tập</h2>
          <span className="chip accent">{answered}/{gradableTotal} câu trắc nghiệm</span>
        </div>
        <div className="progress" style={{ marginTop: 12 }}>
          <span style={{ width: `${progress}%` }} />
        </div>
        <div className="flex between" style={{ marginTop: 14 }}>
          <span className="small muted">
            {correct} lượt đúng · {wrong} lượt sai · {answered} câu đã tiếp cận
          </span>
          <div className="flex">
            <button type="button" className="btn small secondary" onClick={onQuickPractice}>
              Ôn nhanh <ArrowRight size={16} />
            </button>
            <button type="button" className="btn small primary" onClick={() => onNavigate("exam")}>
              Tạo bài kiểm tra
            </button>
          </div>
        </div>
      </div>

      <div className="cols-2">
        <div className="card">
          <h2>Chương / chủ đề</h2>
          <div className="grid" style={{ marginTop: 12 }}>
            {topics.slice(0, 8).map((t) => {
              const topicQuestions = questions.filter((q) => q.topic === t.topic);
              const topicStats = topicQuestions.reduce((sum, q) => {
                const p = questionPerformance[q.id];
                if (p) return { attempts: sum.attempts + p.attempts, correct: sum.correct + p.correct };
                const legacy = records[q.id];
                return legacy ? { attempts: sum.attempts + 1, correct: sum.correct + (legacy.correct ? 1 : 0) } : sum;
              }, { attempts: 0, correct: 0 });
              const acc = topicStats.attempts ? Math.round((topicStats.correct / topicStats.attempts) * 10000) / 100 : 0;
              const topicAnswered = topicQuestions.filter((q) => questionPerformance[q.id] || records[q.id]).length;
              return (
                <div key={t.topic} className="stat-box" style={{ textAlign: "left" }}>
                  <div className="between">
                    <span className="small" style={{ fontWeight: 600 }}>{t.topic}</span>
                    <span className="chip">{t.total} câu</span>
                  </div>
                  <div className="bar" style={{ marginTop: 10 }}>
                    <span style={{ width: `${topicQuestions.length ? (topicAnswered / topicQuestions.length) * 100 : 0}%` }} />
                  </div>
                  <div className="small muted" style={{ marginTop: 8 }}>
                    {topicStats.attempts ? `${acc}% đúng · ${topicStats.correct}/${topicStats.attempts} lượt trả lời` : "Chưa có dữ liệu làm bài"}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <h2>Lịch sử làm bài gần đây</h2>
          {attempts.length === 0 ? (
            <div className="empty" style={{ padding: 28 }}>
              <div className="big"><Flame size={28} /></div>
              Chưa có bài làm nào. Hãy bắt đầu bằng trang Ngân hàng câu hỏi.
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Ngày</th><th>Chủ đề</th><th>Điểm</th><th>Đúng/Sai</th></tr>
                </thead>
                <tbody>
                  {attempts.slice(0, 6).map((a) => (
                    <tr key={a.id}>
                      <td>{new Date(a.date).toLocaleString("vi-VN")}</td>
                      <td>{a.topic}</td>
                      <td>{a.score !== null ? `${a.score}/10` : "Chưa chấm"}</td>
                      <td>{a.correct}/{a.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <button type="button" className="btn small ghost" style={{ marginTop: 12 }} onClick={() => onNavigate("stats")}>
            Xem thống kê chi tiết
          </button>
        </div>
      </div>
    </div>
  );
}
