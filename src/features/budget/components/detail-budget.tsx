import { Typography } from "@/components/ui/typography";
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
          <Typography as="h1" variant="heading-lg">Budget not found</Typography>
          <Typography as="p" variant="body-md" className="mt-2">This budget could not be found.</Typography>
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
      <Typography as="h1" variant="heading-lg" className="mt-3">{budget.category}</Typography>
      <Typography as="p" variant="body-md" className="mt-1 text-ink/70">
        {format(parseISO(budget.startDate), "d MMM yyyy")} – {format(parseISO(budget.endDate), "d MMM yyyy")}
      </Typography>

      <section className="mt-4 max-w-2xl border-2 border-ink bg-white p-5 shadow-[6px_6px_0px_var(--ink)]">
        <div className="flex items-baseline justify-between gap-4">
          <Typography as="h2" variant="heading-sm">Spending</Typography>
          <Typography as="p" variant="label-lg" className="tabular-nums">{percentage.toFixed(0)}%</Typography>
        </div>
        <Progress value={Math.min(percentage, 100)} className="mt-3 gap-0">
          <ProgressLabel className="sr-only">{budget.category} spending</ProgressLabel>
        </Progress>
        <Typography as="p" variant="label-lg" className="mt-3">
          {formatMoney(budget.spent)} <span className="text-ink/60">of {formatMoney(budget.amount)}</span>
        </Typography>

        <dl className="mt-6 grid gap-4 border-t-2 border-ink pt-4 sm:grid-cols-2">
          <div>
            <Typography as="dt" variant="label-md" className="text-ink/65">Budget limit</Typography>
            <Typography as="dd" variant="numeric-md" className="wrap-break-word">{formatMoney(budget.amount)}</Typography>
          </div>
          <div>
            <Typography as="dt" variant="label-md" className="text-ink/65">Remaining</Typography>
            <Typography as="dd" variant="numeric-md" className="wrap-break-word">{formatMoney(budget.amount - budget.spent)}</Typography>
          </div>
        </dl>
      </section>
      <div className="mt-4 max-w-2xl flex justify-start">
        <Button type="button" disabled>Mark as done</Button>
      </div>
    </main>
  );
}
