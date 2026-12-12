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
    <Badge variant="ghost" className={`rounded-none ${lifecycle.badge}`}>{lifecycle.label}</Badge>
    <Badge variant="ghost" className={`rounded-none ${financial.badge}`}>{financial.label}</Badge>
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
  const amountClass = compact ? "text-base leading-6 wrap-anywhere" : "wrap-anywhere";

  return <>
    <div className="flex flex-wrap items-baseline justify-between gap-x-2">
      {compact ? <span className="font-semibold">Spending</span> : <Typography as="h2" variant="heading-sm">Spending</Typography>}
      <span className="font-semibold tabular-nums">{usage} used</span>
    </div>
    <Progress
      value={Math.max(0, Math.min(100, Number(budget.usagePercentage)))}
      aria-valuetext={`${usage} used`}
      aria-describedby={budget.calculationComplete ? undefined : warningId}
      className={`${progressColor} [&_[data-slot=progress-indicator]]:motion-reduce:transition-none`}
    >
      <ProgressLabel className="sr-only">Budget used for {budget.name}</ProgressLabel>
    </Progress>
    <dl className={compact ? "grid grid-cols-2 gap-2" : "grid gap-4 lg:grid-cols-3"}>
      <div className={compact ? "order-2 min-w-0" : "min-w-0"}>
        <dt>Budget</dt>
        <Typography as="dd" variant="numeric-md" className={amountClass}>{money.format(budget.amount)}</Typography>
      </div>
      <div className="min-w-0">
        <dt>Spent</dt>
        <Typography as="dd" variant="numeric-md" className={amountClass}>{money.format(budget.spentAmount)}</Typography>
      </div>
      <div className={compact ? "order-3 col-span-2 flex flex-wrap items-baseline justify-between gap-x-2 border-t border-ink/20 pt-2" : "min-w-0"}>
        <dt>Remaining</dt>
        <Typography as="dd" variant="numeric-md" className={`${amountClass} ${negative ? "text-destructive" : ""}`}>
          {money.format(budget.remainingAmount)}
        </Typography>
      </div>
      {!compact && budget.status === "active" && positive && budget.dailyRemainingAllowance !== null && (
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-ink/20 pt-4 lg:col-span-3">
          <dt>Daily remaining allowance</dt>
          <Typography as="dd" variant="numeric-md" className="text-xl wrap-anywhere">
            {money.format(budget.dailyRemainingAllowance)}
          </Typography>
        </div>
      )}
    </dl>
    {!budget.calculationComplete && <div id={warningId} className="flex gap-2 border-l-2 border-warning bg-warning/10 p-2">
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
      <div>
        <p className="font-semibold">Incomplete calculation</p>
        <p>Some expenses were excluded because their currency is unknown or no historical exchange rate is available.</p>
      </div>
    </div>}
  </>;
}
