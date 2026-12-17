import { describe, expect, it } from "vitest";
import bank from "./question_bank.json";
import type { Question } from "../types";

const questions = bank as Question[];

describe("question bank integrity", () => {
  it("contains the expected complete question set", () => {
    expect(questions).toHaveLength(380);
    expect(questions.filter((q) => q.type === "mcq")).toHaveLength(369);
    expect(questions.filter((q) => q.type === "essay")).toHaveLength(11);
  });


  it("restores every original essay question Q0185-Q0195", () => {
    const essays = questions.filter((q) => q.type === "essay");
    expect(essays.map((q) => q.id).sort()).toEqual([
      "Q0185", "Q0186", "Q0187", "Q0188", "Q0189", "Q0190",
      "Q0191", "Q0192", "Q0193", "Q0194", "Q0195",
    ]);
  });

  it("includes the 15 source-documented supplemental MCQs", () => {
    const supplemental = questions.filter((q) => /^Q03(66|67|68|69|70|71|72|73|74|75|76|77|78|79|80)$/.test(q.id));
    expect(supplemental).toHaveLength(15);
    expect(supplemental.every((q) => q.type === "mcq" && q.verified && q.correct_answer && q.explanation)).toBe(true);
  });

  it("has unique IDs and no empty question text", () => {
    const ids = questions.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(questions.every((q) => q.question.trim().length > 0)).toBe(true);
  });

  it("has a valid answer key for every MCQ", () => {
    const mcq = questions.filter((q) => q.type === "mcq");
    for (const q of mcq) {
      expect(q.correct_answer, q.id).toMatch(/^[A-E]$/);
      expect(Object.keys(q.options), q.id).toContain(q.correct_answer);
      expect(q.verified, q.id).toBe(true);
    }
  });

  it("keeps essay answers as text and outside automatic MCQ grading", () => {
    const essays = questions.filter((q) => q.type === "essay");
    for (const q of essays) {
      expect(typeof q.correct_answer, q.id).toBe("string");
      expect(Object.keys(q.options), q.id).toHaveLength(0);
    }
  });

  it("retains the 70 answered questions from the 2211 source file", () => {
    const sourceQuestions = questions.filter((q) => q.source === "CK EN1003 4.pdf");
    expect(sourceQuestions).toHaveLength(70);
    expect(sourceQuestions.every((q) => q.type === "mcq" && q.correct_answer && q.verified)).toBe(true);
  });
});
