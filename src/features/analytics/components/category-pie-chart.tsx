import { useQuery } from "@tanstack/react-query";
import { addDays, format, parseISO } from "date-fns";
import { Pie, PieChart, Tooltip, type PieLabelRenderProps } from "recharts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Typography } from "@/components/ui/typography";
import { useAuthStore } from "@/lib/stores/auth.store";
import { getCategoryBreakdown, type CategoryBreakdownType } from "../api/get-category-breakdown";
import type { DateRange } from "../report";
import { CategoryDetailDialog } from "./category-detail-dialog";

const chartConfig = {
  income: {
    title: "Income by Category",
    colors: ["var(--success)", "#80CFA1", "#114D37", "#BADA76", "#409782", "#D6EBD9", "#799341"],
  },
  expense: {
    title: "Expense by Category",
    colors: ["var(--destructive)", "var(--secondary)", "#8B3027", "#FFB49B", "var(--primary)", "#F5D990", "#B66023"],
  },
};

const panel = "min-w-0 space-y-3 border-2 border-ink bg-white p-4";
const percent = new Intl.NumberFormat("id-ID", { style: "percent", maximumFractionDigits: 1 });
const categoryLimit = 7;
const dialogWidth = "min(448px, 90vw)";
const dialogHeight = "min(544px, 85dvh)";

const shortNames: Record<string, string> = {
  "Food & Groceries": "Food",
  Transportation: "Transport",
  Investment: "Invest",
};

function categoryLabel({ cx, cy, outerRadius, midAngle, percent, name, index }: PieLabelRenderProps) {
  if (midAngle == null || !percent || !name) return null;
  // Center the label in the largest circle that fits inside the slice.
  const angle = -midAngle * Math.PI / 180;
  const distance = outerRadius / (1 + Math.sin(Math.min(percent, 0.5) * Math.PI));
  const diameter = 2 * (outerRadius - distance) - 4;
  const fontSize = outerRadius < 70 ? 12 : 14;
  if (diameter <= fontSize) return null;

  const fullName = String(name);
  const maxWidth = Math.sqrt(diameter ** 2 - fontSize ** 2);
  return (
    <text
      x={cx + distance * Math.cos(angle)}
      y={cy + distance * Math.sin(angle)}
      textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight={600}
      fill={index === 0 || index === 2 || fullName === "Others" ? "white" : "var(--ink)"}
      pointerEvents="none" aria-hidden="true"
      ref={node => {
        if (!node) return;
        let active = true;
        const fit = () => {
          if (!active) return;
          for (const text of [fullName, shortNames[fullName]]) {
            if (!text) continue;
            node.textContent = text;
            if (node.getComputedTextLength() <= maxWidth) return;
          }
          node.textContent = "";
        };
        fit();
        if (document.fonts.status === "loading") void document.fonts.ready.then(fit);
        return () => { active = false; };
      }}
    />
  );
}

export function CategoryPieChart({ type, range, currency }: {
  type: CategoryBreakdownType;
  range: DateRange;
  currency: string;
}) {
  const { title, colors } = chartConfig[type];
  const sessionVersion = useAuthStore(state => state.sessionVersion);
  const params = { type, start: range.start, end: format(addDays(parseISO(range.end), 1), "yyyy-MM-dd") };
  const query = useQuery({
    queryKey: ["analytics", "category-breakdown", sessionVersion, currency, params],
    queryFn: ({ signal }) => getCategoryBreakdown(params, signal),
  });

  if (query.isPending || query.isError) {
    return (
      <section aria-label={title} className={panel}>
        <Typography as="h2" variant="heading-sm">{title}</Typography>
        {query.isPending ? <p role="status">Loading categories…</p> : (
          <div role="alert">
            <p>Could not load the category breakdown.</p>
            <Button type="button" variant="outline" onClick={() => void query.refetch()}>Retry</Button>
          </div>
        )}
      </section>
    );
  }

  const money = new Intl.NumberFormat("id-ID", { style: "currency", currency: query.data.currency });
  const ranked = query.data.categories.map(row => ({ ...row, amount: Number(row.amount) }))
    .sort((a, b) => b.amount - a.amount);
  const positive = ranked.filter(row => row.amount > 0);
  const total = positive.reduce((sum, row) => sum + row.amount, 0);
  const share = (amount: number) => percent.format(total ? amount / total : 0);
  const slices = positive.slice(0, categoryLimit).map((row, index) => ({ ...row, fill: colors[index] }));
  if (positive.length > categoryLimit) {
    const amount = positive.slice(categoryLimit).reduce((sum, row) => sum + row.amount, 0);
    slices.push({ id: "others", name: "Others", amount, fill: "var(--muted-foreground)" });
  }

  return (
    <section aria-label={title} className={panel}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <Typography as="h2" variant="heading-sm">{title}</Typography>
          <div className="flex flex-wrap items-baseline gap-x-2">
            <Typography variant="numeric-md" className={type === "income" ? "text-success" : "text-destructive"}>
              {money.format(total)}
            </Typography>
          </div>
        </div>
        {!!ranked.length && <Dialog>
          <DialogTrigger render={<Button variant="outline" size="sm" aria-label={`View details for ${title}`} />}>
            View details
          </DialogTrigger>
          <DialogContent
            className="grid-cols-1 grid-rows-[auto_minmax(0,1fr)_auto] gap-0 overflow-hidden p-0"
            style={{
              width: dialogWidth, minWidth: dialogWidth, maxWidth: dialogWidth,
              height: dialogHeight, minHeight: dialogHeight, maxHeight: dialogHeight,
            }}
          >
            <CategoryDetailDialog
              title={title}
              type={type}
              total={money.format(total)}
              categoryLimit={categoryLimit}
              ranked={ranked.map(({ id, name, amount }) => ({ id, name, amount: money.format(amount), share: share(amount) }))}
            />
          </DialogContent>
        </Dialog>}
      </div>
      {total > 0 ? <div className="grid grid-cols-[min(42%,136px)_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[clamp(160px,40%,200px)_minmax(0,1fr)] sm:gap-4">
        <div className="aspect-square w-full">
          <PieChart title={title} responsive width={200} height={200} className="max-h-full max-w-full">
            <Pie data={slices} dataKey="amount" nameKey="name" innerRadius={0} outerRadius="100%" startAngle={90}
              label={categoryLabel} labelLine={false}
              endAngle={-270} stroke="var(--card)" strokeWidth={2} isAnimationActive={false} />
            <Tooltip formatter={value => `${money.format(Number(value))} (${share(Number(value))})`}
              itemStyle={{ color: "var(--ink)" }} />
          </PieChart>
        </div>
        <dl className="grid min-w-0 gap-1 text-sm">
          {slices.map(({ id, name, amount, fill }) => (
            <div key={id} className="flex min-w-0 items-center justify-between gap-2">
              <dt className="flex min-w-0 items-center gap-2 wrap-anywhere">
                <span className="size-3 shrink-0" style={{ backgroundColor: fill }} />{name}
              </dt>
              <dd className="shrink-0 font-semibold tabular-nums">{share(amount)}</dd>
            </div>
          ))}
        </dl>
      </div> : <p className="text-sm text-muted-foreground">No {type} in this period.</p>}
    </section>
  );
}
