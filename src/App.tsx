import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import bank from "./data/question_bank.json";
import type { Attempt, PracticeSession, Question, View } from "./types";
import { Layout } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { Bank } from "./pages/Bank";
import { Practice } from "./pages/Practice";
import { Exam } from "./pages/Exam";
import { Stats } from "./pages/Stats";
import { useLocalStorage } from "./utils/storage";

const QUESTIONS = bank as Question[];

function commit(
  setAttempts: Dispatch<SetStateAction<Attempt[]>>,
  setRecords: Dispatch<SetStateAction<Record<string, { correct: boolean; date: string }>>>,
  attempt: Attempt,
  results: { id: string; correct: boolean }[],
) {
  setAttempts((prev) => [attempt, ...prev].slice(0, 100));
  setRecords((prev) => {
    const next = { ...prev };
    for (const r of results) next[r.id] = { correct: r.correct, date: attempt.date };
    return next;
  });
}

export default function App() {
  const [view, setView] = useState<View>("dashboard");
  const [theme, setTheme] = useLocalStorage<"light" | "dark">("theme", "light");
  const [favorites, setFavorites] = useLocalStorage<string[]>("favorites", []);
  const [attempts, setAttempts] = useLocalStorage<Attempt[]>("attempts", []);
  const [records, setRecords] = useLocalStorage<Record<string, { correct: boolean; date: string }>>("records", {});
  const [practice, setPractice] = useState<PracticeSession | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const startPractice = (ids: string[]) => {
    if (!ids.length) {
      setPractice(null);
      setView("practice");
      return;
    }
    setPractice({ ids, index: 0, answers: {}, flagged: [] });
    setView("practice");
  };

  const navigate = (next: View) => {
    if (next === "practice") {
      // The Practice tab is dedicated to questions the learner most recently answered incorrectly.
      const wrongIds = QUESTIONS
        .filter((q) => q.type === "mcq" && q.correct_answer && q.verified && records[q.id]?.correct === false)
        .map((q) => q.id);
      startPractice(wrongIds);
      return;
    }
    setView(next);
  };

  const exitPractice = () => {
    setPractice(null);
    setView("bank");
  };

  const answerPractice = (id: string, value: string | null) => {
    setPractice((prev) => (prev ? { ...prev, answers: { ...prev.answers, [id]: value } } : prev));
  };

  const move = (delta: number) => {
    setPractice((prev) => {
      if (!prev) return prev;
      const nextIndex = Math.max(0, Math.min(prev.ids.length - 1, prev.index + delta));
      return nextIndex === prev.index ? prev : { ...prev, index: nextIndex };
    });
  };

  const toggleFlag = (id: string) => {
    setPractice((prev) => {
      if (!prev) return prev;
      const flagged = prev.flagged.includes(id) ? prev.flagged.filter((x) => x !== id) : [...prev.flagged, id];
      return { ...prev, flagged };
    });
  };

  const finishPractice = () => {
    if (!practice) return;
    const byId = new Map(QUESTIONS.map((q) => [q.id, q]));
    const gradedIds = new Set(QUESTIONS.filter((q) => q.type === "mcq" && q.correct_answer && q.verified).map((q) => q.id));
    const mcqIds = practice.ids.filter((id) => byId.get(id)?.type === "mcq");
    const answeredMcq = mcqIds.filter((id) => practice.answers[id] !== null && practice.answers[id] !== undefined);
    const results = answeredMcq.filter((id) => gradedIds.has(id)).map((id) => {
      const q = byId.get(id);
      return { id, correct: !!q?.correct_answer && practice.answers[id] === q.correct_answer };
    });
    const correct = results.filter((r) => r.correct).length;
    const wrong = results.length - correct;
    const ungraded = practice.ids.filter((id) => !gradedIds.has(id)).length;
    const attempt: Attempt = {
      id: `${Date.now()}-practice`,
      mode: "practice",
      topic: "Ôn tập",
      total: practice.ids.length,
      correct,
      wrong,
      unanswered: mcqIds.length - answeredMcq.length,
      ungraded,
      score: results.length ? Math.round((correct / results.length) * 1000) / 100 : null,
      date: new Date().toISOString(),
      wrongIds: results.filter((r) => !r.correct && gradedIds.has(r.id)).map((r) => r.id),
    };
    commit(setAttempts, setRecords, attempt, results);
    setPractice(null);
    setView("dashboard");
  };

  const finishExam = (attempt: Attempt, results: { id: string; correct: boolean }[]) => {
    commit(setAttempts, setRecords, attempt, results);
  };

  return (
    <Layout
      view={view}
      onNavigate={navigate}
      theme={theme}
      onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
    >
      {view === "dashboard" && (
        <Dashboard
          questions={QUESTIONS}
          records={records}
          attempts={attempts}
          onNavigate={setView}
          onQuickPractice={() => startPractice(QUESTIONS.slice(0, 10).map((q) => q.id))}
        />
      )}
      {view === "bank" && (
        <Bank
          questions={QUESTIONS}
          records={records}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
          onPractice={startPractice}
        />
      )}
      {view === "practice" && !practice && (
        <div className="card empty">
          <div className="big">Bạn chưa có câu trả lời sai cần ôn lại</div>
          <p>Tab Ôn tập chỉ hiển thị các câu trắc nghiệm đã được xác minh mà bạn trả lời sai gần nhất. Hãy làm bài trong Ngân hàng câu hỏi hoặc bài Kiểm tra để ghi nhận kết quả.</p>
          <div className="flex" style={{ justifyContent: "center", flexWrap: "wrap" }}>
            <button type="button" className="btn secondary" onClick={() => setView("bank")}>
              Mở ngân hàng câu hỏi
            </button>
          </div>
        </div>
      )}
      {view === "practice" && practice && (
        <Practice
          session={practice}
          questions={QUESTIONS}
          onAnswer={answerPractice}
          onNext={() => move(1)}
          onPrev={() => move(-1)}
          onFlag={toggleFlag}
          onExit={exitPractice}
          onFinish={finishPractice}
        />
      )}
      {view === "exam" && (
        <Exam
          questions={QUESTIONS}
          onFinish={finishExam}
          onCancel={() => setView("dashboard")}
        />
      )}
      {view === "stats" && <Stats questions={QUESTIONS} records={records} attempts={attempts} />}
    </Layout>
  );
}
