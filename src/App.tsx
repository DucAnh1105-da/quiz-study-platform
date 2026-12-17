import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import bank from "./data/question_bank.json";
import type { Attempt, PracticeSession, Question, QuestionPerformance, View } from "./types";
import { Layout } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { Bank } from "./pages/Bank";
import { Practice } from "./pages/Practice";
import { Exam } from "./pages/Exam";
import { Stats } from "./pages/Stats";
import { useLocalStorage } from "./utils/storage";

const QUESTIONS = (bank as Question[]).filter((question) => question.type === "mcq" && Object.keys(question.options ?? {}).length >= 2 && !!question.correct_answer && Object.prototype.hasOwnProperty.call(question.options, question.correct_answer));

function commit(
  setAttempts: Dispatch<SetStateAction<Attempt[]>>,
  setRecords: Dispatch<SetStateAction<Record<string, { correct: boolean; date: string }>>>,
  setQuestionPerformance: Dispatch<SetStateAction<Record<string, QuestionPerformance>>>,
  attempt: Attempt,
  results: { id: string; correct: boolean }[],
) {
  setAttempts((prev) => [attempt, ...prev].slice(0, 100));
  setRecords((prev) => {
    const next = { ...prev };
    for (const r of results) next[r.id] = { correct: r.correct, date: attempt.date };
    return next;
  });
  setQuestionPerformance((prev) => {
    const next = { ...prev };
    for (const r of results) {
      const current = next[r.id] ?? { attempts: 0, correct: 0, wrong: 0, lastAnsweredAt: "" };
      next[r.id] = {
        attempts: current.attempts + 1,
        correct: current.correct + (r.correct ? 1 : 0),
        wrong: current.wrong + (r.correct ? 0 : 1),
        lastAnsweredAt: attempt.date,
      };
    }
    return next;
  });
}

export default function App() {
  const [view, setView] = useState<View>("dashboard");
  const [theme, setTheme] = useLocalStorage<"light" | "dark">("theme", "light");
  const [favorites, setFavorites] = useLocalStorage<string[]>("favorites", []);
  const [attempts, setAttempts] = useLocalStorage<Attempt[]>("attempts", []);
  const [records, setRecords] = useLocalStorage<Record<string, { correct: boolean; date: string }>>("records", {});
  const [questionPerformance, setQuestionPerformance] = useLocalStorage<Record<string, QuestionPerformance>>("questionPerformance", {});
  const [practiceHistory, setPracticeHistory] = useLocalStorage<Record<string, string>>("practiceHistory", {});
  const [practice, setPractice] = useState<PracticeSession | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const startPractice = (ids: string[]) => {
    if (ids.length) {
      const reviewedAt = new Date().toISOString();
      setPracticeHistory((prev) => ({ ...prev, ...Object.fromEntries(ids.map((id) => [id, reviewedAt])) }));
    }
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
      // Rank repeated mistakes, balance chapters, and avoid recently reviewed questions.
      const candidates = QUESTIONS.filter((q) => q.type === "mcq" && q.correct_answer && Object.prototype.hasOwnProperty.call(q.options, q.correct_answer));
      const mistakeCount = new Map<string, number>();
      const lastWrong = new Map<string, number>();
      for (const attempt of attempts) {
        const time = new Date(attempt.date).getTime() || 0;
        for (const id of attempt.wrongIds ?? []) {
          mistakeCount.set(id, (mistakeCount.get(id) ?? 0) + 1);
          lastWrong.set(id, Math.max(lastWrong.get(id) ?? 0, time));
        }
      }
      for (const [id, record] of Object.entries(records)) {
        if (!record.correct) {
          mistakeCount.set(id, Math.max(1, mistakeCount.get(id) ?? 0));
          lastWrong.set(id, Math.max(lastWrong.get(id) ?? 0, new Date(record.date).getTime() || 0));
        }
      }
      const now = Date.now();
      const cooldown = 7 * 24 * 60 * 60 * 1000;
      const rank = (q: Question) => (mistakeCount.get(q.id) ?? 0) * 100 + (lastWrong.get(q.id) ?? 0) / 1e13;
      const eligible = candidates.filter((q) => now - (new Date(practiceHistory[q.id] ?? 0).getTime() || 0) >= cooldown);
      const hasFreshQuestions = eligible.length > 0;
      const pool = (hasFreshQuestions ? eligible : candidates).filter((q) => (mistakeCount.get(q.id) ?? 0) > 0);
      const sorted = [...pool].sort((a, b) => {
        const lastA = new Date(practiceHistory[a.id] ?? 0).getTime() || 0;
        const lastB = new Date(practiceHistory[b.id] ?? 0).getTime() || 0;
        return hasFreshQuestions ? rank(b) - rank(a) || lastA - lastB : lastA - lastB || rank(b) - rank(a);
      });
      const buckets = new Map<string, Question[]>();
      for (const q of sorted) buckets.set(q.topic, [...(buckets.get(q.topic) ?? []), q]);
      const topicBuckets = [...buckets.entries()].sort((a, b) => rank(b[1][0]) - rank(a[1][0]));
      const wrongIds: string[] = [];
      while (wrongIds.length < 20 && topicBuckets.some(([, bucket]) => bucket.length)) {
        for (const [, bucket] of topicBuckets) {
          const q = bucket.shift();
          if (q) wrongIds.push(q.id);
          if (wrongIds.length === 20) break;
        }
      }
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
    const gradedIds = new Set(QUESTIONS.filter((q) => q.type === "mcq" && q.correct_answer && Object.prototype.hasOwnProperty.call(q.options, q.correct_answer)).map((q) => q.id));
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
      score: results.length ? Math.round((correct / results.length) * 10000) / 100 : null,
      date: new Date().toISOString(),
      wrongIds: results.filter((r) => !r.correct && gradedIds.has(r.id)).map((r) => r.id),
    };
    commit(setAttempts, setRecords, setQuestionPerformance, attempt, results);
    setPractice(null);
    setView("dashboard");
  };

  const finishExam = (attempt: Attempt, results: { id: string; correct: boolean }[]) => {
    commit(setAttempts, setRecords, setQuestionPerformance, attempt, results);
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
          questionPerformance={questionPerformance}
          attempts={attempts}
          onNavigate={setView}
          onQuickPractice={() => navigate("practice")}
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
          <p>Chưa có câu trắc nghiệm nào được ghi nhận trả lời sai. Hãy làm bài trong Ngân hàng câu hỏi hoặc bài Kiểm tra; hệ thống sẽ ưu tiên câu sai nhiều lần, phân bổ giữa các chương và hạn chế lặp câu vừa ôn trong 7 ngày.</p>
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
      {view === "stats" && <Stats questions={QUESTIONS} records={records} questionPerformance={questionPerformance} attempts={attempts} />}
    </Layout>
  );
}
