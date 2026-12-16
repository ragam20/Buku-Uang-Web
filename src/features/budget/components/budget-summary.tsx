import { useQueries } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Typography } from "@/components/ui/typography";
import type { ListedBudget } from "@/types/response";
import { budgetQueryKey, listBudgets } from "../api/list-budgets";
import { financialStatuses } from "../budget-status";

const metrics = [
  { label: "Active budgets", status: undefined },
  { label: financialStatuses.on_track.label, status: "on_track" },
  { label: financialStatuses.warning.label, status: "warning" },
  { label: financialStatuses.reached.label, status: "reached" },
  { label: financialStatuses.over_budget.label, status: "over_budget" },
] satisfies { label: string; status?: ListedBudget["financialStatus"] }[];

export function BudgetSummary({ sessionVersion, timezone }: { sessionVersion: number; timezone: string }) {
  // The list API returns a total for each filter, including every page of active budgets.
  const counts = useQueries({
    queries: metrics.map(({ status }) => ({
      queryKey: [...budgetQueryKey(sessionVersion), "summary", timezone, status],
      queryFn: async ({ signal }) => {
        const result = await listBudgets({ page: 1, limit: 1, status: "active", financialStatus: status, timezone }, signal);
        return result.pagination.total;
      },
      networkMode: "always",
      refetchOnWindowFocus: true,
    })),
  });
  const failures = counts.filter((count) => count.isError);

  return <section aria-label="Active budget summary">
    <dl className="grid grid-cols-2 gap-px border-2 border-ink bg-ink lg:grid-cols-5">
      {metrics.map(({ label, status }, index) => {
        const count = counts[index];
        return <div key={label} className="min-w-0 bg-card px-4 py-3 first:col-span-2 first:bg-accent lg:first:col-span-1">
          <dt>
            <Typography as="span" variant="label-md" className={status ? `inline-block px-1.5 ${financialStatuses[status].badge}` : undefined}>{label}</Typography>
          </dt>
          <dd className="mt-1">
            {count.isPending
              ? <Skeleton className="h-8 w-10 rounded-none bg-ink/10" aria-label="Loading count" />
              : <Typography variant="numeric-md">{count.data ?? "—"}</Typography>}
          </dd>
        </div>;
      })}
    </dl>
    {failures.length > 0 && <div className="mt-3 flex flex-wrap items-center gap-2">
      <p role="alert" className="text-destructive">Could not refresh the budget summary.</p>
      <Button type="button" variant="outline" size="sm" onClick={() => failures.forEach((count) => void count.refetch())}>Try again</Button>
    </div>}
  </section>;
}
