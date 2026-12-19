import {
  Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceLine,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { format, parseISO } from "date-fns";
import { Typography } from "@/components/ui/typography";
import type { AnalyticsReport, DateRange } from "../report";
import { CategoryPieChart } from "./category-pie-chart";

const compact = new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: 1 });
const panel = "data-panel p-4 @xl:p-6";
const tick = { fill: "var(--ink)", fontFamily: "Geist Variable, sans-serif", fontSize: 14 };

function EmptyChart({ children }: { children: string }) {
  return <p className="mt-4 border-t border-ink/20 py-10 text-center text-sm text-muted-foreground">{children}</p>;
}

export function AnalyticsCharts({ report, range, currency }: {
  report: AnalyticsReport;
  range: DateRange;
  currency: string;
}) {
  const money = new Intl.NumberFormat("id-ID", { style: "currency", currency });
  const tooltipMoney = (value: unknown) => money.format(Number(value));
  const endLabel = format(parseISO(range.end), "d MMM yyyy");
  const periodLabel = range.start === range.end ? endLabel : `${format(parseISO(range.start), "d MMM yyyy")} – ${endLabel}`;
  return (
    <div className="@container grid min-w-0 items-start gap-6">
      <section className={panel} aria-labelledby="income-expense-title">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Typography id="income-expense-title" as="h2" variant="heading-sm">Income vs Expense</Typography>
            <Typography variant="body-sm" className="text-muted-foreground">
              {report.interval} · {periodLabel} · {currency}
            </Typography>
          </div>
          <dl className="grid min-w-0 flex-1 basis-full grid-cols-1 gap-x-6 gap-y-3 text-sm @xl:grid-cols-2 @4xl:flex-initial @4xl:basis-auto">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 @xl:flex-col @xl:items-end">
              <dt className="flex items-center gap-2"><span className="size-3 bg-success" />Income</dt>
              <Typography as="dd" variant="numeric-lg" className="ml-auto max-w-full @max-4xl:text-[1.75rem]/9">{money.format(report.income)}</Typography>
            </div>
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 @xl:flex-col @xl:items-end">
              <dt className="flex items-center gap-2"><span className="size-3 bg-destructive" />Expense</dt>
              <Typography as="dd" variant="numeric-lg" className="ml-auto max-w-full @max-4xl:text-[1.75rem]/9">{money.format(report.expense)}</Typography>
            </div>
          </dl>
        </div>
        {report.income || report.expense ? (
          <div className="mt-6 h-56 @xl:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.bars} title={`Income and expense in ${currency}`} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 4" />
                <XAxis dataKey="label" tick={tick} minTickGap={18} tickLine={false} />
                <YAxis tick={tick} tickLine={false} axisLine={false} tickFormatter={compact.format} width="auto" />
                <Tooltip isAnimationActive={false} formatter={tooltipMoney} />
                <Bar dataKey="income" name="Income" fill="var(--success)" maxBarSize={38} isAnimationActive={false} />
                <Bar dataKey="expense" name="Expense" fill="var(--destructive)" maxBarSize={38} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : <EmptyChart>No income or expenses in this period.</EmptyChart>}
      </section>

      <div className="grid min-w-0 grid-cols-1 gap-6 @4xl:grid-cols-2">
        <CategoryPieChart type="income" range={range} currency={currency} />
        <CategoryPieChart type="expense" range={range} currency={currency} />
      </div>

      <section className={panel} aria-labelledby="trend-title">
        <Typography id="trend-title" as="h2" variant="heading-sm">Monthly Cash Flow</Typography>
        <Typography variant="body-sm" className="text-muted-foreground">Income minus expenses ({currency}) · Six months through {endLabel}</Typography>
        {report.hasTrend ? (
          <div className="mt-6 h-56 @xl:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={report.trend} title={`Monthly net cash flow in ${currency}`} margin={{ top: 8, right: 20, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 4" />
                <XAxis dataKey="label" tick={tick} tickLine={false} minTickGap={12} />
                <YAxis tick={tick} tickLine={false} axisLine={false} tickFormatter={compact.format} width="auto" />
                <ReferenceLine y={0} stroke="var(--ink)" />
                <Tooltip isAnimationActive={false} formatter={tooltipMoney} />
                <Line dataKey="net" name="Net cash flow" stroke="var(--primary)" strokeWidth={3} dot={{ r: 4, fill: "var(--primary)" }} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : <EmptyChart>No income or expenses in these six months.</EmptyChart>}
      </section>
    </div>
  );
}
