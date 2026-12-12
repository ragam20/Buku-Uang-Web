import { format, parseISO } from "date-fns";
import { TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Progress, ProgressLabel } from "@/components/ui/progress";
import { Typography } from "@/components/ui/typography";
import type { ListedBudget } from "@/types/response";

import { financialStatuses, lifecycleStatuses } from "../budget-status";

const percentFormatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 4 });

export function BudgetCard({ budget, categoryNames }: { budget: ListedBudget; categoryNames: Map<string, string> }) {
  const financial = financialStatuses[budget.financialStatus];
  const lifecycle = lifecycleStatuses[budget.status];
  const amountFormatter = new Intl.NumberFormat("id-ID", {
    style: "currency", currency: budget.currency, maximumFractionDigits: 4,
  });
  const usage = `${percentFormatter.format(budget.usagePercentage)}%`;
  const displayedCategories = budget.categoryIds.slice(0, 2);
  const moreCategories = budget.categoryIds.length - displayedCategories.length;

  return <li className="min-w-0">
    <Card size="sm" className="h-full border-ink">
      <CardHeader>
        <div className="flex flex-wrap gap-2">
          <Badge variant="ghost" className={`rounded-none ${lifecycle.badge}`}>{lifecycle.label}</Badge>
          <Badge variant="ghost" className={`rounded-none ${financial.badge}`}>{financial.label}</Badge>
        </div>
        <Typography as="h3" variant="title-lg" className="wrap-anywhere">{budget.name}</Typography>
        <Typography as="p" variant="body-sm" className="text-ink/75">
          {format(parseISO(budget.startDate), "d MMM yyyy")} – {format(parseISO(budget.endDate), "d MMM yyyy")}
          <span className="block">{budget.daysRemaining} {budget.daysRemaining === 1 ? "day" : "days"} remaining</span>
        </Typography>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-x-2">
          <span className="text-sm font-semibold">Spending</span>
          <span className="font-semibold tabular-nums">{usage} used</span>
        </div>
        <Progress
          value={Math.max(0, Math.min(100, Number(budget.usagePercentage)))}
          aria-valuetext={`${usage} used`}
          aria-describedby={budget.calculationComplete ? undefined : `budget-calculation-${budget.id}`}
          className={`${financial.progress} [&_[data-slot=progress-indicator]]:motion-reduce:transition-none`}
        >
          <ProgressLabel className="sr-only">Budget used for {budget.name}</ProgressLabel>
        </Progress>
        <dl className="grid grid-cols-2 gap-2">
          <div className="min-w-0">
            <dt>Spent</dt>
            <Typography as="dd" variant="numeric-md" className="text-base leading-6 wrap-anywhere">
              {amountFormatter.format(budget.spentAmount)}
            </Typography>
          </div>
          <div className="min-w-0">
            <dt>Budget</dt>
            <Typography as="dd" variant="numeric-md" className="text-base leading-6 wrap-anywhere">
              {amountFormatter.format(budget.amount)}
            </Typography>
          </div>
          <div className="col-span-2 flex flex-wrap items-baseline justify-between gap-x-2 border-t border-ink/20 pt-2">
            <dt>Remaining</dt>
            <Typography as="dd" variant="numeric-md" className={`text-base leading-6 wrap-anywhere ${budget.remainingAmount.startsWith("-") ? "text-destructive" : ""}`}>
              {amountFormatter.format(budget.remainingAmount)}
            </Typography>
          </div>
        </dl>
        {!budget.calculationComplete && <div id={`budget-calculation-${budget.id}`} className="flex gap-2 border-l-2 border-warning bg-warning/10 p-2">
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
          <div>
            <p className="font-semibold">Incomplete calculation</p>
            <p>Some expenses could not be converted. Spending and financial status may be incomplete.</p>
          </div>
        </div>}
        <div className="mt-auto flex flex-wrap items-center gap-1.5 border-t border-ink/20 pt-3">
          <span className="mr-1 font-semibold">{budget.scope === "overall" ? "Overall" : "Category"}</span>
          {budget.scope === "overall" ? <span>All expenses</span> : <>
            {displayedCategories.length === 0 && <span>No categories assigned</span>}
            {displayedCategories.map((id) => (
              <Badge key={id} variant="outline" className="max-w-full rounded-none">
                <span className="truncate" title={categoryNames.get(id)}>{categoryNames.get(id) ?? "Category unavailable"}</span>
              </Badge>
            ))}
            {moreCategories > 0 && <span>+{moreCategories} more</span>}
          </>}
        </div>
      </CardContent>
    </Card>
  </li>;
}
