import { Link, useParams } from "react-router";
import { format, parseISO } from "date-fns";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Head } from "@/components/seo/head";
import { Progress, ProgressLabel } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { budgetExamples } from "@/features/budget/data";
import { paths } from "@/config/path";

const formatMoney = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);

export function DetailBudget() {
  const { budgetId } = useParams();
  const budget = budgetExamples.find((item) => item.id === budgetId);

  if (!budget) {
    return (
      <main className="mt-2">
        <Head title="Budget not found" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link to={paths.app.budget.getHref()} />}>Budgets</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbPage>Not found</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <section className="mt-4 max-w-2xl border-2 border-ink bg-white px-4 py-5 shadow-[6px_6px_0px_var(--ink)]">
          <h1 className="font-bold font-display text-3xl">Budget not found</h1>
          <p className="mt-2">This budget could not be found.</p>
        </section>
      </main>
    );
  }

  const percentage = budget.amount > 0 ? (budget.spent / budget.amount) * 100 : 0;

  return (
    <main className="mt-2">
      <Head title={`${budget.category} Budget`} />
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link to={paths.app.budget.getHref()} />}>Budgets</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>{budget.category}</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <h1 className="mt-3 font-bold font-display text-3xl">{budget.category}</h1>
      <p className="mt-1 text-ink/70">
        {format(parseISO(budget.startDate), "d MMM yyyy")} – {format(parseISO(budget.endDate), "d MMM yyyy")}
      </p>

      <section className="mt-4 max-w-2xl border-2 border-ink bg-white p-5 shadow-[6px_6px_0px_var(--ink)]">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-bold">Spending</h2>
          <p className="font-bold tabular-nums">{percentage.toFixed(0)}%</p>
        </div>
        <Progress value={Math.min(percentage, 100)} className="mt-3 gap-0">
          <ProgressLabel className="sr-only">{budget.category} spending</ProgressLabel>
        </Progress>
        <p className="mt-3 font-medium">
          {formatMoney(budget.spent)} <span className="text-ink/60">of {formatMoney(budget.amount)}</span>
        </p>

        <dl className="mt-6 grid gap-4 border-t-2 border-ink pt-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-ink/65">Budget limit</dt>
            <dd className="font-bold">{formatMoney(budget.amount)}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink/65">Remaining</dt>
            <dd className="font-bold">{formatMoney(budget.amount - budget.spent)}</dd>
          </div>
        </dl>
      </section>
      <div className="mt-4 max-w-2xl flex justify-start">
        <Button type="button" disabled>Mark as done</Button>
      </div>
    </main>
  );
}
