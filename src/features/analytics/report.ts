import {
  differenceInCalendarDays, eachDayOfInterval, eachMonthOfInterval, eachWeekOfInterval,
  format, parseISO, startOfMonth, startOfWeek, startOfYear, subMonths,
} from "date-fns";
import type { Category, Transaction } from "@/types/entity";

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

function categoryNames(categories: Category[], names = new Map<string, string>()) {
  for (const category of categories) {
    names.set(String(category.id), category.name);
    if (category.children) categoryNames(category.children, names);
  }
  return names;
}

export function buildAnalytics(transactions: Transaction[], categories: Category[], range: DateRange) {
  const bounds = { start: parseISO(range.start), end: parseISO(range.end) };
  const days = differenceInCalendarDays(bounds.end, bounds.start) + 1;
  const interval = days <= 31 ? "Daily" : days <= 183 ? "Weekly" : "Monthly";
  const dates = interval === "Daily" ? eachDayOfInterval(bounds)
    : interval === "Weekly" ? eachWeekOfInterval(bounds, monday) : eachMonthOfInterval(bounds);
  const buckets = new Map(dates.map(date => [dateKey(date), {
    label: format(date < bounds.start ? bounds.start : date, interval === "Monthly" ? "MMM yy" : "d MMM"),
    income: 0, expense: 0,
  }]));

  const trendDates = eachMonthOfInterval({ start: subMonths(startOfMonth(bounds.end), 5), end: bounds.end });
  const months = new Map(trendDates.map(date => [format(date, "yyyy-MM"), { label: format(date, "MMM yy"), net: 0 }]));
  const names = categoryNames(categories);
  const expenses = new Map<string | null, number>();
  let income = 0;
  let expense = 0;
  let hasTrend = false;

  for (const transaction of transactions) {
    const { type, date, amount } = transaction;
    if (transaction.currencyCode !== "IDR" || type === "transfer" || date > range.end) continue;
    const month = months.get(date.slice(0, 7));
    if (month) {
      month.net += type === "income" ? amount : -amount;
      hasTrend = true;
    }
    if (date < range.start) continue;
    const key = interval === "Daily" ? date : interval === "Monthly" ? date.slice(0, 7) + "-01"
      : dateKey(startOfWeek(parseISO(date), monday));
    const bucket = buckets.get(key);
    if (!bucket) continue;
    bucket[type] += amount;
    if (type === "income") {
      income += amount;
    } else {
      expense += amount;
      const id = names.has(transaction.categoryId) ? transaction.categoryId : null;
      expenses.set(id, (expenses.get(id) ?? 0) + amount);
    }
  }

  const spending = Array.from(expenses, ([id, amount]) => ({
    id, name: (id && names.get(id)) || "Uncategorized", amount, share: expense ? amount / expense : 0,
  })).sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name));

  return { income, expense, interval, bars: [...buckets.values()], spending, hasTrend, trend: [...months.values()] };
}

export type AnalyticsReport = ReturnType<typeof buildAnalytics>;
