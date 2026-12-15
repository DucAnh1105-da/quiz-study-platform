import type { ExamItem, OptionKey, Question } from "../types";

export function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function optionKeys(q: Question): OptionKey[] {
  return Object.keys(q.options) as OptionKey[];
}

/** Build an exam session, optionally shuffling questions and their options. */
export function buildExam(
  questions: Question[],
  count: number,
  shuffleOptions: boolean,
  shuffleQuestions = true,
): ExamItem[] {
  const source = shuffleQuestions ? shuffle(questions) : [...questions];
  const pool = count > 0 && count < source.length ? source.slice(0, count) : source;
  return pool.map((question) => {
    const keys = optionKeys(question);
    const order = shuffleOptions ? shuffle(keys) : keys;
    const answer = question.correct_answer as OptionKey | null;
    const correctIndex = question.type === "mcq" && answer && order.includes(answer) ? order.indexOf(answer) : -1;
    return { question, order, correctIndex };
  });
}

export interface ExamResult {
  correct: number;
  wrong: number;
  unanswered: number;
  ungraded: number;
  graded: number;
  score: number | null;
  wrongIds: string[];
}

export function gradeExam(items: ExamItem[], answers: Record<number, number | null>): ExamResult {
  let correct = 0;
  let wrong = 0;
  let unanswered = 0;
  let ungraded = 0;
  const wrongIds: string[] = [];

  items.forEach((item, index) => {
    if (item.question.type !== "mcq") {
      ungraded += 1;
      return;
    }
    if (!item.question.correct_answer || item.correctIndex < 0) {
      ungraded += 1;
      return;
    }
    const selected = answers[index];
    if (selected === undefined || selected === null) {
      unanswered += 1;
      return;
    }
    if (selected === item.correctIndex) correct += 1;
    else {
      wrong += 1;
      wrongIds.push(item.question.id);
    }
  });

  const graded = correct + wrong;
  return {
    correct,
    wrong,
    unanswered,
    ungraded,
    graded,
    score: graded > 0 ? Math.round((correct / graded) * 10000) / 100 : null,
    wrongIds,
  };
}

export function topicStats(questions: Question[]) {
  const map = new Map<string, { total: number; graded: number }>();
  for (const q of questions) {
    const cur = map.get(q.topic) ?? { total: 0, graded: 0 };
    cur.total += 1;
    if (q.type === "mcq" && q.correct_answer && Object.prototype.hasOwnProperty.call(q.options, q.correct_answer)) cur.graded += 1;
    map.set(q.topic, cur);
  }
  return [...map.entries()]
    .map(([topic, value]) => ({ topic, ...value }))
    .sort((a, b) => b.total - a.total);
}
