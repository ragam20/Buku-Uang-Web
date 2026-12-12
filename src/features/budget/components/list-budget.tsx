import { useEffect, useState } from "react";
import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import * as z from "zod";
import { PaginationControls } from "@/components/pagination-controls";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Typography } from "@/components/ui/typography";
import { isSupportedCurrencyCode, supportedCurrencies } from "@/config/currencies";
import type { CategoryOption } from "@/types/entity";
import { budgetDateSchema, budgetFinancialStatusSchema, budgetScopeSchema, budgetStatusSchema } from "@/types/response";
import { budgetQueryKey, listBudgets } from "../api/list-budgets";
import { financialStatuses, lifecycleStatuses } from "../budget-status";
import { BudgetCard } from "./budget-card";

const pageSize = 6;
const statusOptions = budgetStatusSchema.options.map((value) => ({ value, label: lifecycleStatuses[value].label }));
const financialOptions = budgetFinancialStatusSchema.options.map((value) => ({ value, label: financialStatuses[value].label }));
const currencyOptions = supportedCurrencies.map(({ code }) => ({ value: code, label: code }));
const scopeOptions = [{ value: "overall", label: "Overall" }, { value: "category", label: "Category" }];
const categoryIdSchema = z.uuid().transform((id) => id.toLowerCase());
const gridClass = "grid gap-5 md:grid-cols-2 2xl:grid-cols-3";

export function ListBudget({ sessionVersion, timezone, categories }: {
  sessionVersion: number;
  timezone: string;
  categories: UseQueryResult<CategoryOption[]>;
}) {
  const [params, setParams] = useSearchParams();
  const rawSearch = params.get("search") ?? "";
  const search = rawSearch.replaceAll("\0", "").trim();
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const lifecycle = params.get("status");
  const status = lifecycle === "all" ? undefined : (budgetStatusSchema.safeParse(lifecycle).data ?? "active");
  const financialStatus = budgetFinancialStatusSchema.safeParse(params.get("financialStatus")).data;
  const scope = budgetScopeSchema.safeParse(params.get("scope")).data;
  const currencyParam = params.get("currency");
  const currency = isSupportedCurrencyCode(currencyParam) ? currencyParam : undefined;
  const categoryId = categoryIdSchema.safeParse(params.get("categoryId")).data;
  const startDate = budgetDateSchema.safeParse(params.get("startDate")).data;
  const endDate = budgetDateSchema.safeParse(params.get("endDate")).data;
  const invalidRange = !!startDate && !!endDate && startDate > endDate;
  const pageParam = Number(params.get("page"));
  const page = Number.isSafeInteger(pageParam * pageSize) && Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;
  const hasFilters = !!(search || financialStatus || scope || currency || categoryId || startDate || endDate);
  const canFetch = search === debouncedSearch && !invalidRange;

  const listParams = { page, limit: pageSize, timezone, status, financialStatus, scope, currency, categoryId, startDate, endDate, search: debouncedSearch || undefined };
  const queryKey = [...budgetQueryKey(sessionVersion), "list"] as const;
  const list = useQuery({
    queryKey: [...queryKey, listParams],
    queryFn: ({ signal }) => listBudgets(listParams, signal),
    enabled: canFetch,
    networkMode: "always",
    refetchOnWindowFocus: true,
  });
  const pagination = list.data?.pagination;
  const lastPage = Math.max(1, pagination?.totalPages ?? 0);
  const outOfRange = !!pagination && page > lastPage;
  useEffect(() => {
    if (!canFetch || !outOfRange || list.isFetching) return;
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (lastPage === 1) next.delete("page");
      else next.set("page", String(lastPage));
      return next;
    }, { replace: true });
  }, [canFetch, outOfRange, lastPage, list.isFetching, setParams]);

  const unfilteredParams = { page: 1, limit: 1, timezone };
  const emptyActiveList = canFetch && !hasFilters && status === "active" && pagination?.total === 0;
  const allBudgets = useQuery({
    queryKey: [...queryKey, unfilteredParams],
    queryFn: ({ signal }) => listBudgets(unfilteredParams, signal),
    enabled: emptyActiveList,
    networkMode: "always",
    refetchOnWindowFocus: true,
  });
  const emptyMessage = hasFilters || (status && status !== "active") ? "No matching budgets"
    : emptyActiveList && allBudgets.data?.pagination.total !== 0 ? "No active budgets" : "No budgets yet";
  const categoryOptions = categories.data ?? [];
  const categoryNames = new Map(categoryOptions.map(({ value, label }) => [value, label]));
  const filterSelects = [
    { name: "status", label: "Lifecycle status", options: statusOptions, value: status, all: "All lifecycle statuses" },
    { name: "financialStatus", label: "Financial status", options: financialOptions, value: financialStatus, all: "All financial statuses" },
    { name: "scope", label: "Scope", options: scopeOptions, value: scope, all: "All scopes" },
    { name: "currency", label: "Currency", options: currencyOptions, value: currency, all: "All currencies" },
    { name: "categoryId", label: "Category", options: categoryOptions, value: categoryId, all: "All categories" },
  ];

  function setFilter(name: string, value: string) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(name, value);
      else next.delete(name);
      next.delete("page");
      return next;
    }, { replace: name === "search" });
  }

  const loadingList = !invalidRange && (!canFetch || list.isPending || outOfRange || (emptyActiveList && allBudgets.isPending));

  return <section aria-labelledby="budget-list-heading" className="grid gap-6">
    <div className="grid gap-4 border-2 border-ink bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Typography as="h2" variant="heading-sm" id="budget-list-heading">Budget list</Typography>
        <Button type="button" variant="outline" size="sm" disabled={params.size === 0} onClick={() => setParams({})}>
          Reset filters
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Field className="col-span-2 min-w-0 sm:col-span-1">
          <FieldLabel htmlFor="budget-filter-search">Search</FieldLabel>
          <Input id="budget-filter-search" type="search" placeholder="Search by budget name" value={rawSearch}
            onChange={(event) => setFilter("search", event.target.value)} />
        </Field>
        {filterSelects.map(({ name, label, options, value, all }) => {
          const items = [{ value: "all", label: all }, ...options];
          if (value && !items.some((item) => item.value === value)) items.push({ value, label: "Selected category" });

          return <Field className="min-w-0" key={name}>
            <FieldLabel htmlFor={`budget-filter-${name}`}>{label}</FieldLabel>
            <Select items={items} value={value ?? "all"} onValueChange={(next) => {
              if (next) setFilter(name, next === "all" && name !== "status" ? "" : next);
            }}>
              <SelectTrigger id={`budget-filter-${name}`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                {items.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>;
        })}
        <Field className="min-w-0">
          <FieldLabel htmlFor="budget-filter-start">From date</FieldLabel>
          <Input id="budget-filter-start" className="min-w-0" type="date" max="9999-12-31"
            value={startDate ?? ""} onChange={(event) => setFilter("startDate", event.target.value)} />
        </Field>
        <Field className="min-w-0">
          <FieldLabel htmlFor="budget-filter-end">Through date</FieldLabel>
          <Input id="budget-filter-end" className="min-w-0" type="date" max="9999-12-31" value={endDate ?? ""}
            aria-invalid={invalidRange} aria-describedby={invalidRange ? "budget-filter-date-error" : undefined}
            onChange={(event) => setFilter("endDate", event.target.value)} />
        </Field>
      </div>
      {invalidRange && <FieldError id="budget-filter-date-error">The through date must be on or after the from date.</FieldError>}
      {categories.isError && <div className="flex flex-wrap items-center gap-2">
        <p role="alert" className="text-destructive">Could not load expense categories.</p>
        <Button type="button" variant="outline" size="sm" disabled={categories.isFetching} onClick={() => void categories.refetch()}>Try again</Button>
      </div>}
    </div>

    {loadingList && <div className={gridClass} role="status">
      <span className="sr-only">Loading budgets…</span>
      {[1, 2, 3].map((item) => <Card size="sm" key={item} aria-hidden="true" className="min-h-72 border-ink px-4">
        <Skeleton className="h-5 w-28 rounded-none bg-ink/10" />
        <Skeleton className="h-7 w-3/5 rounded-none bg-ink/10" />
        <Skeleton className="h-5 w-2/3 rounded-none bg-ink/10" />
        <Skeleton className="mt-6 h-2 w-full rounded-none bg-ink/10" />
        <Skeleton className="h-12 w-full rounded-none bg-ink/10" />
      </Card>)}
    </div>}

    {canFetch && list.isError && <div className="flex flex-wrap items-center gap-3 border-2 border-ink bg-card p-4">
      <p role="alert" className="text-destructive">Could not load budgets.</p>
      <Button type="button" variant="outline" size="sm" disabled={list.isFetching} onClick={() => void list.refetch()}>Try again</Button>
    </div>}

    {canFetch && !loadingList && !!list.data?.budgets.length && <ul className={gridClass}>
      {list.data.budgets.map((budget) => <BudgetCard key={budget.id} budget={budget} categoryNames={categoryNames} />)}
    </ul>}
    {canFetch && !loadingList && list.isSuccess && list.data.budgets.length === 0 && (
      <div className="border-2 border-ink bg-card p-6">
        <Typography as="h3" variant="title-md">{emptyMessage}</Typography>
      </div>
    )}

    {canFetch && !loadingList && pagination && pagination.totalPages > 0 && <div className="grid justify-items-center gap-2">
      <p className="tabular-nums">Page {pagination.page} of {pagination.totalPages}</p>
      <PaginationControls currentPage={pagination.page} totalPages={pagination.totalPages} siblingCount={0}
        className="[&_[data-slot=pagination-content]]:flex-wrap [&_[data-slot=pagination-content]]:justify-center"
        onPageChange={(nextPage) => setParams((current) => {
          const next = new URLSearchParams(current);
          if (nextPage === 1) next.delete("page");
          else next.set("page", String(nextPage));
          return next;
        })} />
    </div>}
  </section>;
}
