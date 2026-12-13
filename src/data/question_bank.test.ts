import { describe, expect, it } from "vitest";
import bank from "./question_bank.json";
import type { Question } from "../types";

const questions = bank as Question[];

describe("question bank integrity", () => {
  it("contains the expected complete question set", () => {
    expect(questions).toHaveLength(365);
    expect(questions.filter((q) => q.type === "mcq")).toHaveLength(354);
    expect(questions.filter((q) => q.type === "essay")).toHaveLength(11);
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
