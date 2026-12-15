export type OptionKey = "A" | "B" | "C" | "D" | "E";

export interface Question {
  id: string;
  source: string;
  topic: string;
  question: string;
  options: Partial<Record<OptionKey, string>>;
  correct_answer: string | null;
  explanation: string | null;
  image: string | null;
  verified: boolean;
  type: "mcq" | "essay";
  note?: string;
}

export interface ExamItem {
  question: Question;
  order: OptionKey[];
  correctIndex: number;
}

export interface Attempt {
  id: string;
  mode: "exam" | "practice";
  topic: string;
  total: number;
  correct: number;
  wrong: number;
  unanswered: number;
  ungraded: number;
  score: number | null;
  date: string;
  wrongIds: string[];
}

export type View = "dashboard" | "bank" | "practice" | "exam" | "stats";

export interface PracticeSession {
  ids: string[];
  index: number;
  answers: Record<string, string | null>;
  flagged: string[];
}


export interface QuestionPerformance {
  attempts: number;
  correct: number;
  wrong: number;
  lastAnsweredAt: string;
}
