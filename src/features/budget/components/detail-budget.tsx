import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { Ellipsis, Trash2 } from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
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
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Typography } from "@/components/ui/typography";
import { paths } from "@/config/path";
import { useExpenseCategoryOptions } from "@/hooks/use-expense-category-options";
import { useAuthStore } from "@/lib/stores/auth.store";
import { ApiErrorResponse } from "@/types/api-response";
import type { ListedBudget } from "@/types/response";
import { deleteBudget } from "../api/delete-budget";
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

function DeleteBudget({ budget, sessionVersion, search }: { budget: ListedBudget; sessionVersion: number; search: string }) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);
  const submitting = useRef(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const deletion = useMutation({
    mutationFn: deleteBudget,
    networkMode: "always",
    retry: false,
    onError: () => { submitting.current = false; },
    onSuccess: async (_, id) => {
      const key = budgetQueryKey(sessionVersion);
      const detail = { queryKey: [...key, "detail", id] };
      const collections = [{ queryKey: [...key, "list"] }, { queryKey: [...key, "summary"] }];
      await Promise.all([detail, ...collections].map((filters) => queryClient.cancelQueries(filters)));
      queryClient.removeQueries(detail);
      for (const filters of collections) void queryClient.invalidateQueries(filters);
    },
  });

  function confirmDelete() {
    if (submitting.current || useAuthStore.getState().sessionVersion !== sessionVersion) return;
    submitting.current = true;
    deletion.mutate(budget.id, {
      onSuccess: () => {
        if (useAuthStore.getState().sessionVersion === sessionVersion) {
          void navigate({ pathname: paths.app.budget.getHref(), search }, { replace: true });
        }
      },
    });
  }

  return <Dialog open={open} onOpenChange={(nextOpen, details) => {
    if (submitting.current) {
      details.cancel();
      return;
    }
    setOpen(nextOpen);
  }}>
    <DropdownMenu>
      <DropdownMenuTrigger ref={menuButton} aria-label="Budget actions" render={<Button variant="outline" size="icon" className="shrink-0" />}>
        <Ellipsis aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 rounded-none border-2 border-ink" finalFocus={() => !open}>
        <DropdownMenuItem variant="destructive" className="min-h-10 cursor-pointer rounded-none px-3 text-base" onClick={() => {
          deletion.reset();
          setOpen(true);
        }}>
          <Trash2 aria-hidden="true" /> Delete budget
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    <DialogContent initialFocus={cancelButton} finalFocus={menuButton} showCloseButton={!deletion.isPending} aria-busy={deletion.isPending}>
      <DialogTitle><Typography as="span" variant="heading-sm">Delete budget?</Typography></DialogTitle>
      <DialogDescription className="text-base wrap-anywhere text-ink">
        This will permanently delete <strong>{budget.name}</strong>. You can’t undo this action.
      </DialogDescription>
      {deletion.isError && <Typography as="p" variant="body-sm" role="alert" className="text-destructive">
        Could not delete the budget. Try again.
      </Typography>}
      <div className="flex flex-wrap justify-end gap-3 border-t border-ink/20 pt-4">
        <DialogClose render={<Button ref={cancelButton} type="button" variant="outline" disabled={deletion.isPending} />}>
          Cancel
        </DialogClose>
        <Button type="button" variant="destructive" onClick={confirmDelete} disabled={deletion.isPending}>
          {deletion.isPending ? "Deleting…" : "Delete budget"}
        </Button>
      </div>
    </DialogContent>
  </Dialog>;
}

export function DetailBudget() {
  const budgetId = useParams().budgetId?.toLowerCase() ?? "";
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
        <header className="flex min-w-0 items-start justify-between gap-4">
          <div className="grid min-w-0 gap-2">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Typography as="h1" variant="heading-lg" className="wrap-anywhere">{budget.name}</Typography>
              <BudgetStatuses budget={budget} />
            </div>
            {budget.description && <Typography variant="body-md" className="whitespace-pre-wrap wrap-anywhere text-ink/75">
              {budget.description}
            </Typography>}
          </div>
          <DeleteBudget key={`${sessionVersion}:${budgetId}`} budget={budget} sessionVersion={sessionVersion} search={search} />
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
