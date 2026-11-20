import { useMemo, useState } from "react";
import { DateInput } from "@/components/date-input";
import { Head } from "@/components/seo/head";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { AnalyticsCharts } from "@/features/analytics/analytics-charts";
import { buildAnalytics, presetRange, type Preset } from "@/features/analytics/data";
import { categories, loadDummyTransactions } from "@/types/dummy";

const periods: (Preset | "Custom range")[] = ["Today", "This week", "This month", "This year", "Custom range"];

export default function AnalyticsPage() {
  const [transactions] = useState(loadDummyTransactions);
  const [period, setPeriod] = useState<Preset | "Custom range">("This month");
  const [range, setRange] = useState(() => presetRange("This month"));
  const [draft, setDraft] = useState(range);
  const report = useMemo(() => buildAnalytics(transactions, categories, range), [transactions, range]);
  const invalidRange = draft.start > draft.end;

  const selectPeriod = (next: typeof period) => {
    setPeriod(next);
    if (next === "Custom range") setDraft(range);
    else setRange(presetRange(next));
  };

  return <>
    <Head title="Analytics" />
    <main className="mt-2 min-w-0 space-y-4">
      <Typography as="h1" variant="heading-lg">Analytics</Typography>
      <section className="border-2 border-ink bg-white px-4 py-3" aria-label="Date filter">
        <div role="group" aria-label="Period" className="flex flex-wrap gap-2">
          {periods.map(option => <Button key={option} type="button" size="sm"
            variant={option === period ? "default" : "outline"} aria-pressed={option === period}
            onClick={() => selectPeriod(option)}>{option}</Button>)}
        </div>
        {period === "Custom range" && (
          <form className="mt-4 flex flex-wrap items-end gap-3 border-t border-ink/20 pt-3" onSubmit={event => {
            event.preventDefault();
            if (!invalidRange) setRange(draft);
          }}>
            <label className="grid gap-1 text-sm font-semibold">From
              <DateInput label="Choose start date" value={draft.start} onChange={start => setDraft({ ...draft, start })} />
            </label>
            <label className="grid gap-1 text-sm font-semibold">To
              <DateInput label="Choose end date" value={draft.end} onChange={end => setDraft({ ...draft, end })} />
            </label>
            <Button type="submit" size="sm" disabled={invalidRange}>Apply range</Button>
            {invalidRange && <p role="alert" className="basis-full text-sm text-destructive">Choose an end date on or after the start date.</p>}
          </form>
        )}
      </section>
      <AnalyticsCharts report={report} range={range} />
    </main>
  </>;
}
