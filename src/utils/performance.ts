import type { QuestionPerformance } from "../types";

export interface PerformanceSummary {
  latestAnswered: number;
  latestCorrect: number;
  latestWrong: number;
  latestAccuracy: number;
  attempts: number;
  correctAttempts: number;
  wrongAttempts: number;
  attemptAccuracy: number;
}

/** Latest accuracy uses one most-recent result per question; historical accuracy uses every attempt. */
export function summarizePerformance(
  questionIds: string[],
  records: Record<string, { correct: boolean; date: string }>,
  performance: Record<string, QuestionPerformance>,
): PerformanceSummary {
  const latest = questionIds.flatMap((id) => records[id] ? [records[id]] : []);
  let attempts = 0;
  let correctAttempts = 0;
  let wrongAttempts = 0;

  for (const id of questionIds) {
    const item = performance[id];
    if (item) {
      attempts += item.attempts;
      correctAttempts += item.correct;
      wrongAttempts += item.wrong;
    } else if (records[id]) {
      attempts += 1;
      if (records[id].correct) correctAttempts += 1;
      else wrongAttempts += 1;
    }
  }

  const latestCorrect = latest.filter((item) => item.correct).length;
  const latestWrong = latest.length - latestCorrect;
  return {
    latestAnswered: latest.length,
    latestCorrect,
    latestWrong,
    latestAccuracy: latest.length ? Math.round((latestCorrect / latest.length) * 10000) / 100 : 0,
    attempts,
    correctAttempts,
    wrongAttempts,
    attemptAccuracy: attempts ? Math.round((correctAttempts / attempts) * 10000) / 100 : 0,
  };
}
