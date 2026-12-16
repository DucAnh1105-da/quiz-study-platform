import { describe, expect, it } from "vitest";
import { summarizePerformance } from "./performance";

describe("summarizePerformance", () => {
  it("increases when a previously wrong question is corrected", () => {
    const first = summarizePerformance(["Q1", "Q2"], {
      Q1: { correct: false, date: "2026-01-01" },
      Q2: { correct: true, date: "2026-01-01" },
    }, {});
    const corrected = summarizePerformance(["Q1", "Q2"], {
      Q1: { correct: true, date: "2026-01-02" },
      Q2: { correct: true, date: "2026-01-01" },
    }, {});
    expect(first.latestAccuracy).toBe(50);
    expect(corrected.latestAccuracy).toBe(100);
  });

  it("shows latest-question and all-attempt rates separately", () => {
    const summary = summarizePerformance(["Q1"], {
      Q1: { correct: true, date: "2026-01-02" },
    }, {
      Q1: { attempts: 2, correct: 1, wrong: 1, lastAnsweredAt: "2026-01-02" },
    });
    expect(summary.latestAccuracy).toBe(100);
    expect(summary.attemptAccuracy).toBe(50);
  });

  it("returns zero when no questions have been answered", () => {
    const summary = summarizePerformance(["Q1"], {}, {});
    expect(summary.latestAccuracy).toBe(0);
    expect(summary.attemptAccuracy).toBe(0);
  });
});
