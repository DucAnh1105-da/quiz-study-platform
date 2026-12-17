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
              {q.type === "mcq" && !q.correct_answer && (
                <span className="chip warning">{"Chưa có đáp án"}</span>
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

        <QuestionView
          question={q}
          selected={selected}
          onSelect={(key) => onAnswer(q.id, key)}
          showFeedback={!!selected && !!q.correct_answer && Object.prototype.hasOwnProperty.call(q.options, q.correct_answer)}
        />

      </div>

      <div className="flex between" style={{ marginTop: 16 }}>
        <button type="button" className="btn secondary" onClick={onPrev} disabled={session.index === 0}>
          <ArrowLeft size={16} /> Câu trước
        </button>
        <div className="flex">
          <button type="button" className="btn secondary" onClick={onFinish}>
            <RotateCcw size={16} /> Kết thúc
          </button>
          <button type="button" className="btn primary" onClick={isLast ? onFinish : onNext} disabled={!selected && !isLast}>
            {isLast ? "Hoàn thành" : "Câu tiếp theo"} <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
