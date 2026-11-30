import {
  Bar, BarChart, CartesianGrid, Line, LineChart, Pie, PieChart, ReferenceLine,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { format, parseISO } from "date-fns";
import { Typography } from "@/components/ui/typography";
import type { AnalyticsReport, DateRange } from "../report";

const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: 1 });
const percentage = new Intl.NumberFormat("id-ID", { style: "percent", maximumFractionDigits: 1 });
const tooltipMoney = (value: unknown) => rupiah.format(Number(value));
const categoryColors = ["#b94c32", "#37745a", "#dfab49", "#527b92", "#86688c", "#78664e"];
const panel = "min-w-0 border-2 border-ink bg-white p-4 sm:p-5";
const tick = { fill: "var(--ink)", fontFamily: "Geist Variable, sans-serif", fontSize: 12 };

function EmptyChart({ children }: { children: string }) {
  return <p className="mt-4 border-t border-ink/20 py-10 text-center text-sm text-muted-foreground">{children}</p>;
}

export function AnalyticsCharts({ report, range }: { report: AnalyticsReport; range: DateRange }) {
  const spending = report.spending.map((item, index) => ({
    ...item,
    fill: categoryColors[index] ?? `hsl(${(index * 137.5) % 360} 45% 42%)`,
  }));
  const endLabel = format(parseISO(range.end), "d MMM yyyy");
  const periodLabel = range.start === range.end ? endLabel : `${format(parseISO(range.start), "d MMM yyyy")} – ${endLabel}`;
  return (
    <div className="grid min-w-0 items-start gap-4 xl:grid-cols-2">
      <section className={panel + " xl:col-span-2"} aria-labelledby="income-expense-title">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Typography id="income-expense-title" as="h2" variant="heading-sm">Income vs Expense</Typography>
            <Typography variant="body-sm" className="text-muted-foreground">
              {report.interval} · {periodLabel} · IDR
            </Typography>
          </div>
          <dl className="flex min-w-0 flex-wrap gap-x-6 gap-y-2 text-sm">
            <div className="min-w-0">
              <dt className="flex items-center gap-2"><span className="size-3 bg-success" />Income</dt>
              <Typography as="dd" variant="numeric-md" className="wrap-break-word">{rupiah.format(report.income)}</Typography>
            </div>
            <div className="min-w-0">
              <dt className="flex items-center gap-2"><span className="size-3 bg-destructive" />Expense</dt>
              <Typography as="dd" variant="numeric-md" className="wrap-break-word">{rupiah.format(report.expense)}</Typography>
            </div>
          </dl>
        </div>
        {report.income || report.expense ? (
          <div className="mt-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.bars} title="Income and expense in IDR" margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 4" />
                <XAxis dataKey="label" tick={tick} minTickGap={18} tickLine={false} />
                <YAxis tick={tick} tickLine={false} axisLine={false} tickFormatter={compact.format} width={48} />
                <Tooltip formatter={tooltipMoney} />
                <Bar dataKey="income" name="Income" fill="var(--success)" maxBarSize={38} isAnimationActive={false} />
                <Bar dataKey="expense" name="Expense" fill="var(--destructive)" maxBarSize={38} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : <EmptyChart>No income or expenses in this period.</EmptyChart>}
      </section>

      <section className={panel} aria-labelledby="spending-title">
        <Typography id="spending-title" as="h2" variant="heading-sm">Spending Breakdown (IDR)</Typography>
        {spending.length ? <>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart title="Expense share by category">
                <Pie data={spending} nameKey="name" dataKey="amount" outerRadius="92%" startAngle={90} endAngle={-270} isAnimationActive={false} />
                <Tooltip formatter={tooltipMoney} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="divide-y divide-ink/15 border-t border-ink/30 text-sm">
            {spending.map(item => (
              <li key={item.id ?? "uncategorized"} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2">
                <span className="flex min-w-0 items-center gap-2"><span className="size-3 shrink-0" style={{ backgroundColor: item.fill }} />{item.name}</span>
                <span className="tabular-nums">{rupiah.format(item.amount)} <span className="text-muted-foreground">({percentage.format(item.share)})</span></span>
              </li>
            ))}
          </ul>
        </> : <EmptyChart>No spending in this period.</EmptyChart>}
      </section>

      <section className={panel} aria-labelledby="trend-title">
        <Typography id="trend-title" as="h2" variant="heading-sm">Monthly Cash Flow</Typography>
        <Typography variant="body-sm" className="text-muted-foreground">Income minus expenses (IDR) · Six months through {endLabel}</Typography>
        {report.hasTrend ? (
          <div className="mt-5 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={report.trend} title="Monthly net cash flow in IDR" margin={{ top: 8, right: 20, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 4" />
                <XAxis dataKey="label" tick={tick} tickLine={false} minTickGap={12} />
                <YAxis tick={tick} tickLine={false} axisLine={false} tickFormatter={compact.format} width={48} />
                <ReferenceLine y={0} stroke="var(--ink)" />
                <Tooltip formatter={tooltipMoney} />
                <Line dataKey="net" name="Net cash flow" stroke="var(--primary)" strokeWidth={3} dot={{ r: 4, fill: "var(--primary)" }} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : <EmptyChart>No income or expenses in these six months.</EmptyChart>}
      </section>
    </div>
  );
}
