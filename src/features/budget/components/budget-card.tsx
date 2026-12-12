import { format, parseISO } from "date-fns";
import { Link, useLocation } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { paths } from "@/config/path";
import type { ListedBudget } from "@/types/response";
import { BudgetMetrics, BudgetStatuses } from "./budget-metrics";

export function BudgetCard({ budget, categoryNames }: { budget: ListedBudget; categoryNames: Map<string, string> }) {
  const { search } = useLocation();
  const displayedCategories = budget.categoryIds.slice(0, 2);
  const moreCategories = budget.categoryIds.length - displayedCategories.length;

  return <li className="min-w-0">
    <Link
      to={{ pathname: paths.app.budgetDetail.getHref(budget.id), search }}
      aria-labelledby={`budget-name-${budget.id}`}
      className="group block h-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
    >
      <Card size="sm" className="h-full border-ink">
        <CardHeader>
          <BudgetStatuses budget={budget} />
          <Typography as="h3" variant="title-lg" id={`budget-name-${budget.id}`} className="wrap-anywhere group-hover:underline">
            {budget.name}
          </Typography>
          <Typography as="p" variant="body-sm" className="text-ink/75">
            {format(parseISO(budget.startDate), "d MMM yyyy")} – {format(parseISO(budget.endDate), "d MMM yyyy")}
            <span className="block">{budget.daysRemaining} {budget.daysRemaining === 1 ? "day" : "days"} remaining</span>
          </Typography>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col gap-3">
          <BudgetMetrics budget={budget} compact />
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
    </Link>
  </li>;
}
