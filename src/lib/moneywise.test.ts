import { describe, expect, it } from "vitest";
import {
  filterTransactions,
  makeSample,
  parseSaved,
  summarize,
  validateTransaction,
  validateGoal,
  type Transaction,
} from "./moneywise";
const today = "2026-12-09";
const entries: Transaction[] = [
  { id: "1", date: "2026-12-01", type: "in", category: "Pocket Money", amount: 1000 },
  {
    id: "2",
    date: "2026-12-03",
    type: "out",
    category: "Food & Snacks",
    amount: 450,
    note: "Canteen",
  },
  { id: "3", date: "2026-12-05", type: "out", category: "Travel", amount: 550 },
];
describe("MoneyWise rules", () => {
  it("rejects an empty required date", () =>
    expect(
      validateTransaction(
        { ...entries[0], date: "", type: "in", category: "Pocket Money", amount: 1 },
        today,
      ),
    ).toBe("Please choose a valid date."));
  it("rejects future dates", () =>
    expect(
      validateTransaction(
        { date: "2026-12-10", type: "in", category: "Pocket Money", amount: 1 },
        today,
      ),
    ).toBe("Date cannot be in the future."));
  it("rejects zero amounts", () =>
    expect(
      validateTransaction({ date: today, type: "out", category: "Travel", amount: 0 }, today),
    ).toContain("greater than ₹0"));
  it("rejects negative amounts", () =>
    expect(
      validateTransaction({ date: today, type: "out", category: "Travel", amount: -1 }, today),
    ).toContain("greater than ₹0"));
  it("rejects invalid numeric amounts", () =>
    expect(
      validateTransaction({ date: today, type: "out", category: "Travel", amount: NaN }, today),
    ).toContain("valid number"));
  it("rejects invalid calendar dates", () =>
    expect(
      validateTransaction(
        { date: "2026-02-30", type: "out", category: "Travel", amount: 1 },
        today,
      ),
    ).toBe("Please choose a valid date."));
  it("calculates received minus spent and highest category percentage", () => {
    const s = summarize(entries, null, today);
    expect(s.received).toBe(1000);
    expect(s.spent).toBe(1000);
    expect(s.balance).toBe(0);
    expect(s.categoryAlert).toBe("Travel is 55% of your spending.");
  });
  it("calculates remaining amount divided by days", () => {
    const s = summarize(entries, { targetAmount: 500, targetDate: "2026-12-19" }, today);
    expect(s.dateAlert).toBe("Save ₹50 a day to reach your goal in 10 days.");
    expect(s.remaining).toBe(500);
  });
  it("handles achieved goal", () => {
    const s = summarize(
      [entries[0] as Transaction],
      { targetAmount: 1000, targetDate: today },
      today,
    );
    expect(s.progress).toBe(100);
    expect(s.remaining).toBe(0);
    expect(s.dateAlert).toContain("Goal achieved");
  });
  it("handles past target dates", () => {
    const s = summarize(entries, { targetAmount: 100, targetDate: "2026-12-08" }, today);
    expect(s.days).toBe(0);
    expect(s.dateAlert).toContain("date has passed");
  });
  it("handles zero remaining days without division", () =>
    expect(summarize(entries, { targetAmount: 100, targetDate: today }, today).dateAlert).toBe(
      "Your goal is due today. You still need ₹100.",
    ));
  it("handles no goal", () => {
    const s = summarize(entries, null, today);
    expect(s.days).toBeNull();
    expect(s.dateAlert).toContain("Set a savings goal");
  });
  it("handles empty history", () => {
    const s = summarize([], null, today);
    expect(s.balance).toBe(0);
    expect(s.spending).toEqual([]);
    expect(s.categoryAlert).toContain("No expenses yet");
  });
  it("handles single-category spending", () =>
    expect(
      summarize(
        entries.filter((t) => t.category === "Travel"),
        null,
        today,
      ).categoryAlert,
    ).toBe("Travel is 100% of your spending."));
  it("combines category, dates and search and recalculates dashboard", () => {
    const visible = filterTransactions(entries, {
      category: "Food & Snacks",
      from: "2026-12-02",
      to: "2026-12-04",
      search: "canteen",
    });
    expect(visible.map((t) => t.id)).toEqual(["2"]);
    expect(summarize(visible, null, today).balance).toBe(-450);
  });
  it("sorts newest first", () =>
    expect(
      filterTransactions(entries, { category: "All", from: "", to: "", search: "" }).map(
        (t) => t.id,
      ),
    ).toEqual(["3", "2", "1"]));
  it("seeds eight realistic entries only when requested and roundtrips storage", () => {
    const seed = makeSample(today);
    expect(seed.transactions).toHaveLength(8);
    expect(parseSaved(JSON.stringify(seed))).toEqual(seed);
    expect(parseSaved('{"transactions":[],"goal":null}').transactions).toEqual([]);
  });
  it("validates positive goal amount", () =>
    expect(validateGoal({ targetAmount: -2, targetDate: today })).toBe(
      "Target amount must be greater than ₹0.",
    ));
  it("handles negative balance without negative progress", () =>
    expect(
      summarize(
        entries.filter((t) => t.type === "out"),
        { targetAmount: 500, targetDate: "2026-12-19" },
        today,
      ).progress,
    ).toBe(0));
  it("updates totals after an edit and deletion", () => {
    const edited = entries.map((t) => (t.id === "2" ? { ...t, amount: 200 } : t));
    expect(summarize(edited, null, today).balance).toBe(250);
    expect(
      summarize(
        edited.filter((t) => t.id !== "3"),
        null,
        today,
      ).balance,
    ).toBe(800);
  });
  it("sums currency without floating point drift", () =>
    expect(
      summarize(
        [
          { id: "a", date: today, type: "in", category: "Pocket Money", amount: 0.1 },
          { id: "b", date: today, type: "in", category: "Pocket Money", amount: 0.2 },
        ],
        null,
        today,
      ).balance,
    ).toBe(0.3));
});
