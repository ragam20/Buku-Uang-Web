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
  const amountClass = compact ? "text-base/6 wrap-anywhere" : "text-xl/7 wrap-anywhere lg:text-2xl/8";
  const remaining = <Typography as="dd" variant={compact ? "numeric-md" : "numeric-lg"}
    className={`${compact ? "text-xl/7 @xl:text-base/6" : "text-3xl/10 sm:text-4xl/11"} wrap-anywhere ${negative ? "text-destructive" : ""}`}>
    {money.format(budget.remainingAmount)}
  </Typography>;

  const progress = <div className={compact ? "flex items-center gap-3" : "grid gap-2"}>
    <span className={`font-semibold tabular-nums wrap-anywhere ${compact ? "order-last w-24 max-w-1/2 text-right text-sm" : ""}`}>{usage} used</span>
    <Progress
      value={Math.max(0, Math.min(100, Number(budget.usagePercentage)))}
      aria-valuetext={`${usage} used`}
      aria-describedby={budget.calculationComplete ? undefined : warningId}
      className={`${progressColor} ${compact ? "flex-1 [&_[data-slot=progress-track]]:h-2.5" : "[&_[data-slot=progress-track]]:h-5"} [&_[data-slot=progress-indicator]]:motion-reduce:transition-none`}
    >
      <ProgressLabel className="sr-only">Budget used for {budget.name}</ProgressLabel>
    </Progress>
  </div>;

  return <>
    {!compact && <>
      <dl>
        <dt className="text-lg font-semibold">Remaining</dt>
        {remaining}
      </dl>
      {progress}
    </>}
    <dl className={compact
      ? "grid grid-cols-2 gap-x-4 gap-y-2 text-sm @xl:grid-cols-3 @3xl:text-right @3xl:[&_dt]:sr-only"
      : "grid gap-4 border-t border-ink/20 pt-4 sm:grid-cols-2 xl:grid-cols-3"}>
      <div className="min-w-0">
        <dt>Spent</dt>
        <Typography as="dd" variant="numeric-md" className={amountClass}>{money.format(budget.spentAmount)}</Typography>
      </div>
      <div className={compact ? "min-w-0 text-right" : "min-w-0"}>
        <dt>Budget limit</dt>
        <Typography as="dd" variant="numeric-md" className={amountClass}>{money.format(budget.amount)}</Typography>
      </div>
      {compact && <div className="order-first col-span-2 min-w-0 border-t border-ink/15 pt-2 @xl:order-last @xl:col-span-1 @xl:border-0 @xl:pt-0 @xl:text-right">
        <dt>Remaining</dt>
        {remaining}
      </div>}
      {!compact && budget.status === "active" && positive && budget.dailyRemainingAllowance !== null && (
        <div className="min-w-0">
          <dt>Daily remaining allowance</dt>
          <Typography as="dd" variant="numeric-md" className={amountClass}>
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
