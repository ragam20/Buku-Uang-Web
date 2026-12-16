import { format, parseISO } from "date-fns";
import { ChevronRight } from "lucide-react";
import { Link, useLocation } from "react-router";
import { Typography } from "@/components/ui/typography";
import { paths } from "@/config/path";
import type { ListedBudget } from "@/types/response";
import { BudgetMetrics, BudgetStatuses } from "./budget-metrics";

export function BudgetRow({ budget, categoryNames }: { budget: ListedBudget; categoryNames: Map<string, string> }) {
  const { search } = useLocation();
  const categories = budget.categoryIds.slice(0, 2).map((id) => categoryNames.get(id) ?? "Category unavailable");
  const moreCategories = budget.categoryIds.length - categories.length;

  return <li>
    <Link
      to={{ pathname: paths.app.budgetDetail.getHref(budget.id), search }}
      aria-labelledby={`budget-name-${budget.id}`}
      className="group relative grid items-center gap-x-4 gap-y-3 px-4 py-3 hover:bg-background/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink @3xl:grid-cols-3 @3xl:pr-12"
    >
      <div className="grid min-w-0 grid-cols-1 gap-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pr-6 @3xl:pr-0">
          <Typography as="h2" variant="title-md" id={`budget-name-${budget.id}`} className="wrap-anywhere group-hover:underline">
            {budget.name}
          </Typography>
          <BudgetStatuses budget={budget} />
        </div>
        <p className="flex gap-1 text-sm text-ink/75">
          <span className="truncate">
            {budget.scope === "overall" ? "All expenses" : categories.join(", ") || "No categories assigned"}
          </span>
          {moreCategories > 0 && <span className="shrink-0">+{moreCategories} more</span>}
        </p>
        <p className="text-sm tabular-nums">
          {format(parseISO(budget.startDate), "d MMM yyyy")} – {format(parseISO(budget.endDate), "d MMM yyyy")}
          <span className="ml-1 inline-block">· {budget.daysRemaining} {budget.daysRemaining === 1 ? "day" : "days"} left</span>
        </p>
      </div>
      <div className="grid min-w-0 gap-3 @3xl:col-span-2">
        <BudgetMetrics budget={budget} compact />
      </div>
      <ChevronRight aria-hidden="true" className="absolute top-4 right-4 size-5 @3xl:top-1/2 @3xl:-translate-y-1/2" />
    </Link>
  </li>;
}
