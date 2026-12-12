import { useQuery } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { Link, useLocation, useParams } from "react-router";
import * as z from "zod";
import { Head } from "@/components/seo/head";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Typography } from "@/components/ui/typography";
import { paths } from "@/config/path";
import { useExpenseCategoryOptions } from "@/hooks/use-expense-category-options";
import { useAuthStore } from "@/lib/stores/auth.store";
import { ApiErrorResponse } from "@/types/api-response";
import type { ListedBudget } from "@/types/response";
import { getBudget } from "../api/get-budget";
import { budgetQueryKey } from "../api/list-budgets";
import { BudgetMetrics, BudgetStatuses } from "./budget-metrics";

function BudgetCategories({ budget, sessionVersion }: { budget: ListedBudget; sessionVersion: number }) {
  const categories = useExpenseCategoryOptions(sessionVersion, budget.scope === "category" && budget.categoryIds.length > 0);

  if (budget.scope === "overall") return <Typography variant="body-md">All expenses</Typography>;
  if (!budget.categoryIds.length) return <Typography variant="body-md">No categories assigned</Typography>;
  if (categories.isPending) return <p role="status">Loading expense categories…</p>;
  if (categories.isError) return <div className="flex flex-wrap items-center gap-3">
    <p role="alert" className="text-destructive">Could not load expense categories.</p>
    <Button variant="outline" size="sm" disabled={categories.isFetching} onClick={() => void categories.refetch()}>Try again</Button>
  </div>;

  const names = new Map(categories.data.map(({ value, label }) => [value, label]));
  return <ul className="flex flex-wrap gap-2">
    {budget.categoryIds.map((id) => (
      <li key={id} className="max-w-full">
        <Badge variant="outline" className="h-auto max-w-full rounded-none py-1 text-sm wrap-anywhere whitespace-normal">
          {names.get(id) ?? "Category unavailable"}
        </Badge>
      </li>
    ))}
  </ul>;
}

export function DetailBudget() {
  const { budgetId = "" } = useParams();
  const { search } = useLocation();
  const sessionVersion = useAuthStore((state) => state.sessionVersion);
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const validId = z.uuid().safeParse(budgetId).success;
  const query = useQuery({
    queryKey: [...budgetQueryKey(sessionVersion), "detail", budgetId, timezone],
    queryFn: ({ signal }) => getBudget(budgetId, timezone, signal),
    enabled: validId,
    networkMode: "always",
    refetchOnWindowFocus: true,
  });
  const notFound = !validId || (query.error instanceof ApiErrorResponse && query.error.httpStatus === 404);
  const budget = notFound ? undefined : query.data;
  const title = notFound ? "Budget not found" : budget?.name ?? "Budget details";

  return <div className="mt-2 grid min-w-0 gap-6 pb-8">
    <Head title={title} />
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link to={{ pathname: paths.app.budget.getHref(), search }} />}>Budgets</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem className="min-w-0"><BreadcrumbPage className="wrap-anywhere">{title}</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>

    {notFound && <Typography as="h1" variant="heading-lg">Budget not found</Typography>}
    {validId && query.isPending && (
      <div role="status" className="grid gap-6">
        <span className="sr-only">Loading budget details…</span>
        <Skeleton className="h-16 w-2/3 rounded-none bg-ink/10" />
        <Skeleton className="h-64 rounded-none bg-ink/10" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-40 rounded-none bg-ink/10" />
          <Skeleton className="h-40 rounded-none bg-ink/10" />
        </div>
      </div>
    )}
    {!notFound && query.isError && (
      <div className="flex flex-wrap items-center gap-4 border-2 border-ink bg-card p-4">
        <p role="alert" className="text-destructive">
          {budget ? "Could not refresh budget details." : "Could not load budget details."}
        </p>
        <Button variant="outline" disabled={query.isFetching} onClick={() => void query.refetch()}>Try again</Button>
      </div>
    )}
    {budget && (
      <>
        <header className="grid min-w-0 gap-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Typography as="h1" variant="heading-lg" className="wrap-anywhere">{budget.name}</Typography>
            <BudgetStatuses budget={budget} />
          </div>
          {budget.description && <Typography variant="body-md" className="whitespace-pre-wrap wrap-anywhere text-ink/75">
            {budget.description}
          </Typography>}
        </header>

        <Card className="min-w-0">
          <CardContent className="grid min-w-0 gap-4 text-base">
            <BudgetMetrics budget={budget} />
          </CardContent>
        </Card>

        <div className="grid min-w-0 gap-6 lg:grid-cols-2">
          <Card className="min-w-0">
            <CardContent className="grid gap-3">
              <Typography as="h2" variant="heading-sm">Period</Typography>
              <dl className="grid gap-2 text-base">
                <div className="flex flex-wrap justify-between gap-x-4">
                  <dt>Period type</dt>
                  <dd className="font-semibold capitalize">{budget.periodType}</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-x-4">
                  <dt>Start date</dt>
                  <dd><time dateTime={budget.startDate}>{format(parseISO(budget.startDate), "d MMM yyyy")}</time></dd>
                </div>
                <div className="flex flex-wrap justify-between gap-x-4">
                  <dt>End date</dt>
                  <dd><time dateTime={budget.endDate}>{format(parseISO(budget.endDate), "d MMM yyyy")}</time></dd>
                </div>
                <div className="flex flex-wrap justify-between gap-x-4 border-t border-ink/20 pt-2">
                  <dt>Days remaining</dt>
                  <dd className="font-semibold tabular-nums">{budget.daysRemaining}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
          <Card className="min-w-0">
            <CardContent className="grid gap-3">
              <Typography as="h2" variant="heading-sm">Categories</Typography>
              <BudgetCategories budget={budget} sessionVersion={sessionVersion} />
            </CardContent>
          </Card>
        </div>
      </>
    )}
  </div>;
}
