import { describe, expect, it } from "vitest";
import { buildExam, gradeExam } from "./quiz";
import type { Question } from "../types";

function q(overrides: Partial<Question>): Question {
  return {
    id: "T1",
    source: "test",
    topic: "Chủ đề",
    question: "Câu hỏi?",
    options: { A: "A", B: "B", C: "C" },
    correct_answer: "A",
    explanation: null,
    image: null,
    verified: true,
    type: "mcq",
    ...overrides,
  };
}

describe("buildExam", () => {
  it("keeps the correct option aligned after shuffling options", () => {
    const questions = [q({})];
    for (let i = 0; i < 40; i += 1) {
      const items = buildExam(questions, 1, true);
      expect(items).toHaveLength(1);
      expect([...items[0].order].sort()).toEqual(["A", "B", "C"]);
      expect(items[0].order[items[0].correctIndex]).toBe("A");
      expect(items[0].question.correct_answer).toBe("A");
    }
  });

  it("preserves question order when shuffling is disabled", () => {
    const questions = [q({ id: "1" }), q({ id: "2" }), q({ id: "3" })];
    expect(buildExam(questions, 2, false, false).map((x) => x.question.id)).toEqual(["1", "2"]);
  });

  it("grades an available LMS answer key even when verified is false", () => {\n    const item = buildExam([q({ id: "lms", correct_answer: "B", verified: false })], 1, false, false);\n    expect(item[0].correctIndex).toBe(1);\n    const result = gradeExam(item, { 0: 1 });\n    expect(result.correct).toBe(1);\n    expect(result.ungraded).toBe(0);\n  });\n\n  it("keeps essay questions out of MCQ scoring", () => {
    const essay = q({ id: "essay", type: "essay", options: {}, correct_answer: "Sample answer" });
    const items = buildExam([essay], 1, false);
    expect(items[0].correctIndex).toBe(-1);
    const result = gradeExam(items, { 0: 0 });
    expect(result.ungraded).toBe(1);
    expect(result.graded).toBe(0);
  });

  it("limits the number of questions", () => {
    const questions = [q({ id: "1" }), q({ id: "2" }), q({ id: "3" })];
    expect(buildExam(questions, 2, false)).toHaveLength(2);
    expect(buildExam(questions, 0, false)).toHaveLength(3);
  });
});

describe("gradeExam", () => {
  it("grades correct, wrong and unanswered", () => {
    const items = buildExam(
      [
        q({ id: "1" }),
        q({ id: "2", options: { A: "A", B: "B", C: "C" }, correct_answer: "B" }),
        q({ id: "3", correct_answer: "A" }),
        q({ id: "4", correct_answer: null }),
      ],
      4,
      false,
      false,
    );
    const result = gradeExam(items, { 0: 0, 1: 0, 2: null, 3: 0 });
    expect(result.correct).toBe(1);
    expect(result.wrong).toBe(1);
    expect(result.unanswered).toBe(1);
    expect(result.ungraded).toBe(1);
    expect(result.score).toBe(5);
  });

  it("treats essays as ungraded", () => {
    const items = buildExam([q({ id: "1", type: "essay", options: {} })], 1, false);
    const result = gradeExam(items, { 0: 0 });
    expect(result.ungraded).toBe(1);
    expect(result.score).toBeNull();
  });
});
