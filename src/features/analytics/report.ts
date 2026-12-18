import {
  addDays, differenceInCalendarDays, eachDayOfInterval, eachMonthOfInterval, eachWeekOfInterval,
  format, parseISO, startOfMonth, startOfWeek, startOfYear, subMonths,
} from "date-fns";
import type { DailyIncomeExpense } from "@/types/response";

export type DateRange = { start: string; end: string };
export type Preset = "Today" | "This week" | "This month" | "This year";

const monday = { weekStartsOn: 1 } as const;
const dateKey = (date: Date) => format(date, "yyyy-MM-dd");

export function presetRange(preset: Preset, today = new Date()): DateRange {
  const starts = {
    Today: today,
    "This week": startOfWeek(today, monday),
    "This month": startOfMonth(today),
    "This year": startOfYear(today),
  };
  return { start: dateKey(starts[preset]), end: dateKey(today) };
}

function trendStart(end: Date) {
  return subMonths(startOfMonth(end), 5);
}

export function analyticsRequestRange(range: DateRange): DateRange {
  const end = parseISO(range.end);
  const firstTrendDay = dateKey(trendStart(end));
  return {
    start: range.start < firstTrendDay ? range.start : firstTrendDay,
    end: dateKey(addDays(end, 1)),
  };
}

export function buildAnalytics(rows: DailyIncomeExpense[], range: DateRange) {
  const bounds = { start: parseISO(range.start), end: parseISO(range.end) };
  const days = differenceInCalendarDays(bounds.end, bounds.start) + 1;
  const interval = days <= 31 ? "Daily" : days <= 183 ? "Weekly" : "Monthly";
  const dates = interval === "Daily" ? eachDayOfInterval(bounds)
    : interval === "Weekly" ? eachWeekOfInterval(bounds, monday) : eachMonthOfInterval(bounds);
  const buckets = new Map(dates.map(date => [dateKey(date), {
    label: format(date < bounds.start ? bounds.start : date, interval === "Monthly" ? "MMM yy" : "d MMM"),
    income: 0, expense: 0,
  }]));

  const trendDates = eachMonthOfInterval({ start: trendStart(bounds.end), end: bounds.end });
  const months = new Map(trendDates.map(date => [format(date, "yyyy-MM"), { label: format(date, "MMM yy"), net: 0 }]));
  let income = 0;
  let expense = 0;
  let hasTrend = false;

  for (const row of rows) {
    const date = row.start;
    if (date > range.end) continue;
    const dayIncome = Number(row.income);
    const dayExpense = Number(row.expense);
    const month = months.get(date.slice(0, 7));
    if (month) {
      month.net += dayIncome - dayExpense;
      hasTrend ||= dayIncome !== 0 || dayExpense !== 0;
    }
    if (date < range.start) continue;
    const key = interval === "Daily" ? date : interval === "Monthly" ? date.slice(0, 7) + "-01"
      : dateKey(startOfWeek(parseISO(date), monday));
    const bucket = buckets.get(key);
    if (!bucket) continue;
    bucket.income += dayIncome;
    bucket.expense += dayExpense;
    income += dayIncome;
    expense += dayExpense;
  }

  return { income, expense, interval, bars: [...buckets.values()], hasTrend, trend: [...months.values()] };
}

export type AnalyticsReport = ReturnType<typeof buildAnalytics>;
