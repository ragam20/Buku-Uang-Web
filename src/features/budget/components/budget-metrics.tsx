import { TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress, ProgressLabel } from "@/components/ui/progress";
import { Typography } from "@/components/ui/typography";
import type { ListedBudget } from "@/types/response";
import { financialStatuses, lifecycleStatuses } from "../budget-status";

const percentFormatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 4 });

export function BudgetStatuses({ budget }: { budget: ListedBudget }) {
  const financial = financialStatuses[budget.financialStatus];
  const lifecycle = lifecycleStatuses[budget.status];

  return <div className="flex flex-wrap gap-2">
    <Badge variant="ghost" className={`h-auto rounded-none text-sm font-semibold ${lifecycle.badge}`}>{lifecycle.label}</Badge>
    <Badge variant="ghost" className={`h-auto rounded-none text-sm font-semibold ${financial.badge}`}>{financial.label}</Badge>
  </div>;
}

export function BudgetMetrics({ budget, compact = false }: { budget: ListedBudget; compact?: boolean }) {
  const money = new Intl.NumberFormat("id-ID", {
    style: "currency", currency: budget.currency, maximumFractionDigits: 4,
  });
  const usage = `${percentFormatter.format(budget.usagePercentage)}%`;
  const progressColor = financialStatuses[budget.financialStatus].progress;
  const warningId = `budget-calculation-${budget.id}`;
  const negative = budget.remainingAmount.startsWith("-");
  const positive = !negative && /[1-9]/.test(budget.remainingAmount);
  const amountVariant = compact ? "numeric-sm" : "numeric-md";
  const remaining = <Typography as="dd" variant={compact ? "numeric-sm" : "numeric-lg"}
    className={negative ? "text-destructive" : undefined}>
    {money.format(budget.remainingAmount)}
  </Typography>;

  const progress = <div className={compact ? "flex items-center gap-3" : "grid gap-2"}>
    <span className={`font-semibold tabular-nums wrap-anywhere ${compact ? "order-last w-24 max-w-1/2 text-right text-sm" : ""}`}>{usage} used</span>
    <Progress
      value={Math.max(0, Math.min(100, Number(budget.usagePercentage)))}
      aria-valuetext={`${usage} used`}
      aria-describedby={budget.calculationComplete ? undefined : warningId}
      className={`${progressColor} ${compact ? "flex-1 [&_[data-slot=progress-track]]:h-3" : "[&_[data-slot=progress-track]]:h-4"} [&_[data-slot=progress-indicator]]:motion-reduce:transition-none`}
    >
      <ProgressLabel className="sr-only">Budget used for {budget.name}</ProgressLabel>
    </Progress>
  </div>;

  return <>
    {!compact && <>
      <dl className="flex flex-wrap items-center justify-between gap-2">
        <dt className="text-xl font-semibold">Remaining</dt>
        {remaining}
      </dl>
      {progress}
    </>}
    <dl className={compact
      ? "grid grid-cols-1 gap-x-4 gap-y-2 text-sm @xl:grid-cols-3 @xl:text-right @3xl:[&_dt]:sr-only @max-xl:*:grid @max-xl:*:grid-cols-[auto_1fr] @max-xl:*:items-baseline @max-xl:*:gap-2"
      : "grid grid-cols-1 gap-4 border-t border-ink/20 pt-4 @2xl:grid-cols-2 @2xl:text-right @5xl:grid-cols-3"}>
      <div className="min-w-0">
        <dt>Spent</dt>
        <Typography as="dd" variant={amountVariant}>{money.format(budget.spentAmount)}</Typography>
      </div>
      <div className="min-w-0">
        <dt>Budget limit</dt>
        <Typography as="dd" variant={amountVariant}>{money.format(budget.amount)}</Typography>
      </div>
      {compact && <div className="min-w-0 border-t border-ink/20 pt-2 font-semibold @xl:border-0 @xl:pt-0">
        <dt>Remaining</dt>
        {remaining}
      </div>}
      {!compact && budget.status === "active" && positive && budget.dailyRemainingAllowance !== null && (
        <div className="min-w-0">
          <dt>Daily remaining allowance</dt>
          <Typography as="dd" variant={amountVariant}>
            {money.format(budget.dailyRemainingAllowance)}
          </Typography>
        </div>
      )}
    </dl>
    {compact && progress}
    {!budget.calculationComplete && <div id={warningId} className="flex gap-2 border-l-2 border-warning bg-warning/10 p-2">
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
      <div>
        <p className="font-semibold">Incomplete calculation</p>
        <p>Some expenses were excluded because their currency is unknown or no historical exchange rate is available.</p>
      </div>
    </div>}
  </>;
}
