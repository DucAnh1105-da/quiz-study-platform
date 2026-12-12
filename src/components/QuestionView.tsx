import { CheckCircle2, XCircle, MinusCircle } from "lucide-react";
import type { OptionKey, Question } from "../types";

interface Props {
  question: Question;
  order?: OptionKey[];
  selected?: string | null;
  onSelect?: (key: OptionKey) => void;
  showFeedback?: boolean;
  review?: boolean;
  disabled?: boolean;
}

const letters: OptionKey[] = ["A", "B", "C", "D", "E"];

export function QuestionView({
  question,
  order,
  selected,
  onSelect,
  showFeedback = false,
  review = false,
  disabled = false,
}: Props) {
  const keys = order ?? (Object.keys(question.options) as OptionKey[]);
  const correct = question.correct_answer;

  return (
    <div className="options">
      {keys.map((key) => {
        const text = question.options[key];
        if (text === undefined) return null;
        const isCorrect = correct === key;
        const isSelected = selected === key;
        let className = "option";
        if (isSelected) className += " selected";
        if (showFeedback || review) {
          if (isCorrect) className += " correct";
          else if (isSelected) className += " wrong";
        }
        return (
          <button
            key={key}
            type="button"
            className={className}
            onClick={() => onSelect?.(key)}
            disabled={disabled || !onSelect}
            aria-pressed={isSelected}
          >
            <span className="key">{key}</span>
            <span>{text}</span>
            {(showFeedback || review) && isCorrect && (
              <span className="icon-right">
                <CheckCircle2 size={18} />
              </span>
            )}
            {(showFeedback || review) && isSelected && !isCorrect && (
              <span className="icon-right">
                <XCircle size={18} />
              </span>
            )}
          </button>
        );
      })}
      {keys.length === 0 && (
        <div className="empty" style={{ padding: 20, textAlign: "left" }}>
          Câu hỏi tự luận: người học trả lời bằng văn bản. Bài này không có phương án lựa chọn.
        </div>
      )}

      {showFeedback && (
        <div className="feedback">
          {correct ? (
            selected === correct ? (
              <div className="feedback success">
                <strong>
                  <CheckCircle2 size={16} style={{ verticalAlign: -3, marginRight: 6 }} />
                  Chính xác
                </strong>
                Đáp án đúng là {correct}.
              </div>
            ) : (
              <div className="feedback danger">
                <strong>
                  <XCircle size={16} style={{ verticalAlign: -3, marginRight: 6 }} />
                  Chưa đúng
                </strong>
                Đáp án đúng là {correct}. {question.explanation ?? ""}
              </div>
            )
          ) : (
            <div className="feedback neutral">
              <strong>
                <MinusCircle size={16} style={{ verticalAlign: -3, marginRight: 6 }} />
                Chưa có đáp án chính thức
              </strong>
              Tài liệu chưa cung cấp đáp án cho câu này, nên hệ thống không tự đánh giá.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
