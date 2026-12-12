import { useMemo, useState } from "react";
import { Bookmark, CheckCircle2, Search, Sparkles, XCircle } from "lucide-react";
import type { Question } from "../types";

type Status = "all" | "unanswered" | "correct" | "wrong";

interface Props {
  questions: Question[];
  records: Record<string, { correct: boolean; date: string }>;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onPractice: (ids: string[]) => void;
}

export function Bank({ questions, records, favorites, onToggleFavorite, onPractice }: Props) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("all");
  const [status, setStatus] = useState<Status>("all");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [count, setCount] = useState(10);

  const topics = useMemo(() => ["all", ...Array.from(new Set(questions.map((q) => q.topic)))], [questions]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return questions.filter((item) => {
      if (topic !== "all" && item.topic !== topic) return false;
      if (onlyFavorites && !favorites.includes(item.id)) return false;
      if (q) {
        const hay = [item.question, item.source, item.topic, Object.values(item.options)].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (status === "unanswered" && records[item.id]) return false;
      if (status === "correct" && !records[item.id]?.correct) return false;
      if (status === "wrong" && records[item.id]?.correct !== false) return false;
      return true;
    });
  }, [questions, query, topic, status, onlyFavorites, favorites, records]);

  const practiceIds = useMemo(() => {
    const pool = filtered.length ? filtered : questions;
    return pool.slice(0, Math.max(1, Math.min(count, pool.length))).map((q) => q.id);
  }, [filtered, questions, count]);

  return (
    <div>
      <div className="toolbar">
        <div className="flex" style={{ flex: "1 1 320px" }}>
          <Search size={18} style={{ marginLeft: 10 }} />
          <input
            className="input"
            placeholder="Tìm câu hỏi, chủ đề, nguồn..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select className="select" value={topic} onChange={(e) => setTopic(e.target.value)}>
          {topics.map((t) => (
            <option key={t} value={t}>{t === "all" ? "Tất cả chủ đề" : t}</option>
          ))}
        </select>
        <select className="select" value={status} onChange={(e) => setStatus(e.target.value as Status)}>
          <option value="all">Tất cả</option>
          <option value="unanswered">Chưa làm</option>
          <option value="correct">Đã đúng</option>
          <option value="wrong">Đã sai</option>
        </select>
        <button
          type="button"
          className={`btn small ${onlyFavorites ? "primary" : "secondary"}`}
          onClick={() => setOnlyFavorites((v) => !v)}
        >
          <Bookmark size={16} fill={onlyFavorites ? "currentColor" : "none"} /> Yêu thích
        </button>
      </div>

      <div className="between" style={{ marginBottom: 12 }}>
        <span className="small muted">{filtered.length} câu hỏi phù hợp</span>
        <div className="flex small">
          <label htmlFor="count">Ôn số lượng:</label>
          <select
            id="count"
            className="select small"
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
          >
            {[5, 10, 15, 20, 30, 50].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card empty">
          <div className="big"><Search size={30} /></div>
          Không tìm thấy câu hỏi nào. Thử đổi từ khóa hoặc bộ lọc.
        </div>
      ) : (
        <div className="question-list">
          {filtered.map((q) => {
            const rec = records[q.id];
            const fav = favorites.includes(q.id);
            return (
              <article key={q.id} className="card question-item">
                <div className="grow">
                  <div className="flex between">
                    <div className="flex small">
                      <span className="q-badge">{q.id}</span>
                      <span className="q-badge">{q.topic}</span>
                      {q.type === "essay" && <span className="q-badge">tự luận</span>}
                      {!q.correct_answer && <span className="q-badge pending">chưa có đáp án</span>}
                    </div>
                    <button
                      type="button"
                      className="icon-btn small"
                      onClick={() => onToggleFavorite(q.id)}
                      aria-label="Yêu thích"
                      style={{ width: 34, height: 34 }}
                    >
                      <Bookmark size={16} fill={fav ? "currentColor" : "none"} />
                    </button>
                  </div>
                  <p className="q-text">{q.question}</p>
                  <div className="q-meta">
                    <span>Nguồn: {q.source}</span>
                    <span>{Object.keys(q.options).length} phương án</span>
                    {rec ? (
                      rec.correct ? (
                        <span className="q-badge correct"><CheckCircle2 size={14} /> Đã đúng</span>
                      ) : (
                        <span className="q-badge wrong"><XCircle size={14} /> Đã sai</span>
                      )
                    ) : (
                      <span className="q-badge pending">Chưa làm</span>
                    )}
                  </div>
                </div>
                <div className="flex">
                  <button
                    type="button"
                    className="btn small primary"
                    onClick={() => onPractice([q.id])}
                  >
                    <Sparkles size={16} /> Ôn
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="card flex between" style={{ marginTop: 16 }}>
        <span className="small muted">
          Ôn nhanh {practiceIds.length} câu đầu tiên trong danh sách đã lọc (có thể thay đổi bằng ô số lượng).
        </span>
        <button type="button" className="btn small primary" onClick={() => onPractice(practiceIds)}>
          Bắt đầu ôn tập
        </button>
      </div>
    </div>
  );
}
