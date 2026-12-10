import { Typography } from "@/components/ui/typography";
import { useState } from "react";
import { Link } from "react-router";
import { format, parseISO } from "date-fns";
import { Button } from "@/components/ui/button";
import { Line } from "@/components/line";
import { FilterBox } from "@/components/filter-box";
import { PaginationControls } from "@/components/pagination-controls";
import { Progress, ProgressLabel } from "@/components/ui/progress";
import { SortBy } from "@/components/sort-by";
import { paths } from "@/config/path";
import { budgetExamples, type BudgetExample } from "@/lib/dummy";

const pageSize = 5;

const sortOptions = [
  { label: "Start date: newest", value: "start-newest" },
  { label: "Start date: oldest", value: "start-oldest" },
  { label: "Amount: highest", value: "amount-highest" },
  { label: "Amount: lowest", value: "amount-lowest" },
  { label: "Category: A–Z", value: "category-asc" },
] as const;

type SortOption = (typeof sortOptions)[number]["value"];

const formatMoney = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);

const getPercentage = (budget: BudgetExample) =>
  budget.amount > 0 ? (budget.spent / budget.amount) * 100 : 0;

function sortBudgets(budgets: BudgetExample[], sortBy: SortOption) {
  return [...budgets].sort((a, b) => {
    switch (sortBy) {
      case "start-newest":
        return b.startDate.localeCompare(a.startDate);
      case "start-oldest":
        return a.startDate.localeCompare(b.startDate);
      case "amount-highest":
        return b.amount - a.amount;
      case "amount-lowest":
        return a.amount - b.amount;
      case "category-asc":
        return a.category.localeCompare(b.category);
      default:
        return 0;
    }
  });
}

export function ListBudget() {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<SortOption>("start-newest");
  const [categoryQuery, setCategoryQuery] = useState("");
  const search = categoryQuery.trim().toLocaleLowerCase();
  const matchingBudgets = budgetExamples.filter((budget) =>
    budget.category.toLocaleLowerCase().includes(search),
  );
  const sortedBudgets = sortBudgets(matchingBudgets, sortBy);
  const totalPages = Math.ceil(sortedBudgets.length / pageSize);
  const paginatedBudgets = sortedBudgets.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const handleSortChange = (value: SortOption) => {
    setSortBy(value);
    setCurrentPage(1);
  };

  const handleFilterApply = (query: string) => {
    setCategoryQuery(query);
    setCurrentPage(1);
  };

  const handleFilterReset = () => {
    setCategoryQuery("");
    setCurrentPage(1);
  };

  return (
    <section className="border-2 bg-white px-4 py-2" aria-labelledby="budget-list-heading">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Typography as="h2" variant="heading-sm" id="budget-list-heading">Budget list</Typography>
        <div className="flex min-w-0 items-center gap-2 sm:justify-end">
          <div className="min-w-0 flex-1 sm:flex-initial">
            <SortBy
              options={sortOptions}
              value={sortBy}
              onChange={handleSortChange}
              label="Sort by"
              className="w-full sm:w-52"
            />
          </div>
          <div className="shrink-0">
            <FilterBox
              active={Boolean(search)}
              onApply={handleFilterApply}
              onReset={handleFilterReset}
              triggerClassName="w-12 shrink-0 px-0 sm:w-28"
            />
          </div>
        </div>
      </div>

      <div className="mt-4">
        {paginatedBudgets.length === 0 && (
          <Typography as="p" variant="body-md" className="py-6 text-center text-ink/70">No budgets match this search.</Typography>
        )}
        {paginatedBudgets.map((budget) => {
          const percentage = getPercentage(budget);

          return (
            <div key={budget.id}>
              <Line />
              <div className="my-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <Typography as="h3" variant="title-sm">{budget.category}</Typography>
                    <Typography as="p" variant="body-sm" className="text-ink/70">
                      {format(parseISO(budget.startDate), "d MMM yyyy")} – {format(parseISO(budget.endDate), "d MMM yyyy")}
                    </Typography>
                  </div>
                  <Typography as="p" variant="label-lg" className="mt-1">
                    {formatMoney(budget.spent)} <span className="text-ink/60">of {formatMoney(budget.amount)}</span>
                  </Typography>
                  <Progress value={Math.min(percentage, 100)} className="mt-3 gap-0">
                    <ProgressLabel className="sr-only">{budget.category} spending</ProgressLabel>
                  </Progress>
                  <Typography as="p" variant="label-md" className="mt-1 text-right tabular-nums">{percentage.toFixed(0)}%</Typography>
                </div>
                <Button variant="outline" render={<Link to={paths.app.budgetDetail.getHref(budget.id)} />}>
                  View detail
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </section>
  );
}
