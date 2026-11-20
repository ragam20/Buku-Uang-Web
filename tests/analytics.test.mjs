import assert from "node:assert/strict";
import test from "node:test";
import { buildAnalytics, presetRange } from "../src/features/analytics/data.ts";

const categories = [{
  id: 1, name: "Needs", children: [{ id: 11, name: "Food" }, { id: 12, name: "Transport" }],
}];
const entry = (type, amount, date, categoryId = "11") => ({ type, amount, date, categoryId });
const range = { start: "2026-01-10", end: "2026-01-12" };

test("inclusive daily totals and spending shares exclude internal transfers", () => {
  const report = buildAnalytics([
    entry("income", 1000000, range.start), entry("expense", 250000, range.start),
    entry("transfer", 100000, range.end), entry("expense", 150000, range.end, "12"),
    entry("expense", 80000, "2026-01-13"),
  ], categories, range);
  assert.equal(report.income, 1000000);
  assert.equal(report.expense, 400000);
  assert.deepEqual(report.bars.map(({ income, expense }) => [income, expense]), [[1000000, 250000], [0, 0], [0, 150000]]);
  assert.deepEqual(report.spending.map(({ name, amount, share }) => [name, amount, share]), [
    ["Food", 250000, 0.625], ["Transport", 150000, 0.375],
  ]);
  assert.equal(report.trend.at(-1).net, 600000);
});

test("six months cross the year boundary and end on the selected day", () => {
  const report = buildAnalytics([
    entry("income", 10, "2025-07-31"), entry("expense", 5, "2025-08-01"),
    entry("income", 2, "2025-12-31"), entry("income", 12, "2026-01-01"),
    entry("income", 30, "2026-01-13"),
  ], categories, { start: range.end, end: range.end });
  assert.deepEqual(report.trend.map(p => p.net), [-5, 0, 0, 0, 2, 12]);
  assert.equal(report.hasTrend, true);
  assert.equal(report.income, 0);
});

test("range length selects daily, Monday-based weekly, or monthly buckets", () => {
  const data = [entry("expense", 500, "2025-12-28"), entry("expense", 100, "2025-12-30", "unknown"), entry("expense", 200, "2026-01-30", "missing")];
  const weekly = buildAnalytics(data, categories, { start: "2025-12-30", end: "2026-01-30" });
  assert.equal(weekly.interval, "Weekly");
  assert.deepEqual(weekly.bars.map(p => p.expense), [100, 0, 0, 0, 200]);
  assert.deepEqual(weekly.spending.map(p => [p.name, p.amount]), [["Uncategorized", 300]]);
  for (const [end, expected] of [["2026-01-31", "Daily"], ["2026-02-01", "Weekly"], ["2026-07-02", "Weekly"], ["2026-07-03", "Monthly"]]) {
    assert.equal(buildAnalytics([], [], { start: "2026-01-01", end }).interval, expected);
  }
  const monthly = buildAnalytics(data, categories, { start: "2025-09-30", end: "2026-04-01" });
  assert.deepEqual(monthly.bars.map(p => p.expense), [0, 0, 0, 600, 200, 0, 0, 0]);
});

test("empty and transfer-only windows have no activity, but a zero net month can have activity", () => {
  for (const transactions of [[], [entry("transfer", 100, range.end)]]) {
    const report = buildAnalytics(transactions, [], range);
    assert.deepEqual([report.income, report.expense, report.spending.length, report.hasTrend], [0, 0, 0, false]);
  }
  assert.equal(buildAnalytics([entry("income", 10, range.end), entry("expense", 10, range.end)], [], range).hasTrend, true);
});

test("presets use local dates and the week starts on Monday", () => {
  const today = new Date(2026, 0, 4, 23, 59);
  for (const [period, start] of [["Today", "2026-01-04"], ["This week", "2025-12-29"], ["This month", "2026-01-01"], ["This year", "2026-01-01"]]) {
    assert.deepEqual(presetRange(period, today), { start, end: "2026-01-04" });
  }
});
