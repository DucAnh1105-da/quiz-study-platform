import { describe, expect, it } from "vitest";
import bank from "./question_bank.json";
import type { Question } from "../types";

const questions = bank as Question[];

describe("question bank integrity", () => {
  it("contains only the complete multiple-choice question set", () => {
    expect(questions).toHaveLength(429);
    expect(questions.every((q) => q.type === "mcq" && Object.keys(q.options ?? {}).length >= 2 && !!q.correct_answer && Object.prototype.hasOwnProperty.call(q.options, q.correct_answer))).toBe(true);
  });

  it("includes the 15 source-documented supplemental MCQs", () => {
    const supplemental = questions.filter((q) => /^Q03(66|67|68|69|70|71|72|73|74|75|76|77|78|79|80)$/.test(q.id));
    expect(supplemental).toHaveLength(15);
    expect(supplemental.every((q) => q.verified && q.correct_answer && q.explanation)).toBe(true);
  });

  it("includes all 60 questions from EN1003 exam code 1002", () => {
    const exam = questions.filter((q) => q.source === "Đề thi cuối kỳ EN1003 mã đề 1002 (09/05/2022)");
    expect(exam).toHaveLength(60);
    expect(exam.every((q) => q.type === "mcq" && q.verified && q.correct_answer !== null && /^[A-D]$/.test(q.correct_answer))).toBe(true);
  });

  it("has unique IDs and no empty question text", () => {
    const ids = questions.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(questions.every((q) => q.question.trim().length > 0)).toBe(true);
  });

  it("has a valid answer key and options for every question", () => {
    for (const q of questions) {
      expect(q.correct_answer, q.id).toMatch(/^[A-E]$/);
      expect(Object.keys(q.options), q.id).toContain(q.correct_answer);
      expect(q.verified, q.id).toBe(true);
    }
  });

  it("retains the 70 answered questions from the 2211 source file", () => {
    const sourceQuestions = questions.filter((q) => q.source === "CK EN1003 4.pdf");
    expect(sourceQuestions).toHaveLength(70);
    expect(sourceQuestions.every((q) => q.correct_answer && q.verified)).toBe(true);
  });
});
