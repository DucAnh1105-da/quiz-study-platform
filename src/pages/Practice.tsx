import { ArrowLeft, ArrowRight, Flag, FlagOff, RotateCcw, X } from "lucide-react";
import type { Question } from "../types";
import { QuestionView } from "../components/QuestionView";

export interface PracticeSession {
  ids: string[];
  index: number;
  answers: Record<string, string | null>;
  flagged: string[];
}

interface Props {
  session: PracticeSession;
  questions: Question[];
  onAnswer: (id: string, value: string | null) => void;
  onNext: () => void;
  onPrev: () => void;
  onFlag: (id: string) => void;
  onExit: () => void;
  onFinish: () => void;
}

export function Practice({ session, questions, onAnswer, onNext, onPrev, onFlag, onExit, onFinish }: Props) {
  const q = questions.find((x) => x.id === session.ids[session.index]);
  if (!q) {
    return (
      <div className="card empty">
        Phiên ôn tập đã kết thúc.
        <div style={{ marginTop: 12 }}>
          <button type="button" className="btn small primary" onClick={onFinish}>Xem kết quả</button>
        </div>
      </div>
    );
  }

  const selected = session.answers[q.id] ?? null;
  const total = session.ids.length;
  const isLast = session.index === total - 1;
  const isEssay = q.type === "essay";

  return (
    <div className="grid">
      <div className="practice-head card" style={{ marginBottom: 0 }}>
        <div className="grow">
          <div className="between small muted" style={{ marginBottom: 6 }}>
            <span>
              Ôn câu đã sai · Câu {session.index + 1}/{total} · {q.topic}
            </span>
            <span>
              {session.flagged.includes(q.id) && (
                <span className="chip warning" style={{ marginRight: 8 }}>
                  <Flag size={14} /> Đánh dấu xem lại
                </span>
              )}
              {q.type === "mcq" && (!q.correct_answer || !q.verified) && (
                <span className="chip warning">{q.correct_answer ? "Đáp án tham khảo — chưa xác minh" : "Chưa có đáp án"}</span>
              )}
            </span>
          </div>
          <div className="progress">
            <span style={{ width: `${((session.index + (selected ? 1 : 0)) / total) * 100}%` }} />
          </div>
        </div>
        <div className="flex">
          <button type="button" className="icon-btn" onClick={() => onFlag(q.id)} aria-label="Đánh dấu">
            {session.flagged.includes(q.id) ? <FlagOff size={18} /> : <Flag size={18} />}
          </button>
          <button type="button" className="icon-btn" onClick={onExit} aria-label="Thoát">
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <p className="q-text" style={{ fontSize: "1.08rem", marginBottom: 8 }}>{q.question}</p>
        <p className="small muted" style={{ marginBottom: 0 }}>
          Nguồn: {q.source} · {q.options ? Object.keys(q.options).length : 0} phương án
        </p>

        {isEssay ? (
          <div style={{ marginTop: 16 }}>
            <textarea
              className="input"
              rows={6}
              placeholder="Viết câu trả lời của bạn..."
              value={typeof selected === "string" ? selected : ""}
              onChange={(e) => onAnswer(q.id, e.target.value || null)}
              style={{ width: "100%", font: "inherit", padding: 12, borderRadius: 12, border: "1px solid var(--border)", background: "var(--bg-elevated)", color: "var(--foreground)" }}
            />
            <p className="small muted" style={{ marginTop: 8 }}>
              Câu tự luận không có phương án và không được tự động chấm.
            </p>
            {q.correct_answer && (
              <details style={{ marginTop: 12 }}>
                <summary style={{ cursor: "pointer" }}>Xem nội dung trả lời tham khảo</summary>
                <div className="feedback neutral" style={{ marginTop: 10, whiteSpace: "pre-wrap" }}>
                  {q.correct_answer}
                </div>
              </details>
            )}
          </div>
        ) : (
          <QuestionView
            question={q}
            selected={selected}
            onSelect={(key) => onAnswer(q.id, key)}
            showFeedback={!!selected && !!q.verified}
          />
        )}
        {q.type === "mcq" && selected && q.correct_answer && !q.verified && (
          <div className="feedback neutral">
            <strong>Đáp án tham khảo: {q.correct_answer} — chưa xác minh</strong>
            {q.explanation ?? "Câu này không được tính điểm vì đáp án chưa được xác minh."}
          </div>
        )}
      </div>

      <div className="flex between" style={{ marginTop: 16 }}>
        <button type="button" className="btn secondary" onClick={onPrev} disabled={session.index === 0}>
          <ArrowLeft size={16} /> Câu trước
        </button>
        <div className="flex">
          <button type="button" className="btn secondary" onClick={onFinish}>
            <RotateCcw size={16} /> Kết thúc
          </button>
          <button type="button" className="btn primary" onClick={isLast ? onFinish : onNext} disabled={!isEssay && !selected && !isLast}>
            {isLast ? "Hoàn thành" : "Câu tiếp theo"} <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
