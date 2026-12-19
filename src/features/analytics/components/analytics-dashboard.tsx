import { useState } from "react";
import { DateInput } from "@/components/date-input";
import { Button } from "@/components/ui/button";
import { AnalyticsCharts } from "./analytics-charts";
import { useQuery } from "@tanstack/react-query";
import { useUser } from "@/hooks/use-user";
import { useAuthStore } from "@/lib/stores/auth.store";
import { getIncomeExpense } from "../api/get-income-expense";
import { analyticsRequestRange, buildAnalytics, presetRange, type Preset } from "../report";

const periods: (Preset | "Custom range")[] = ["Today", "This week", "This month", "This year", "Custom range"];

export function AnalyticsDashboard() {
  const [period, setPeriod] = useState<Preset | "Custom range">("This month");
  const [range, setRange] = useState(() => presetRange("This month"));
  const [draft, setDraft] = useState(range);
  const sessionVersion = useAuthStore(state => state.sessionVersion);
  const user = useUser();
  const currency = user.data?.settings[0]?.baseCurrency;
  const params = analyticsRequestRange(range);
  const analytics = useQuery({
    queryKey: ["analytics", sessionVersion, currency, params],
    queryFn: ({ signal }) => getIncomeExpense(params, signal),
    enabled: Boolean(currency),
    staleTime: 0,
  });
  const invalidRange = draft.start > draft.end;

  const selectPeriod = (next: typeof period) => {
    setPeriod(next);
    if (next === "Custom range") setDraft(range);
    else setRange(presetRange(next));
  };

  return <>
    <section className="data-panel p-4" aria-label="Date filter">
      <div role="group" aria-label="Period" className="grid grid-cols-2 gap-3 @2xl:flex @2xl:flex-wrap">
        {periods.map(option => <Button key={option} type="button" size="sm" className="last:col-span-2"
          variant={option === period ? "default" : "outline"} aria-pressed={option === period}
          onClick={() => selectPeriod(option)}>{option}</Button>)}
      </div>
      {period === "Custom range" && (
        <form className="mt-4 flex flex-wrap items-end gap-3 border-t border-ink/20 pt-3" onSubmit={event => {
          event.preventDefault();
          if (!invalidRange) setRange(draft);
        }}>
          <label className="grid min-w-0 flex-1 gap-2 basis-44 text-sm font-semibold">From
            <DateInput label="Choose start date" value={draft.start} onChange={start => setDraft({ ...draft, start })} />
          </label>
          <label className="grid min-w-0 flex-1 gap-2 basis-44 text-sm font-semibold">To
            <DateInput label="Choose end date" value={draft.end} onChange={end => setDraft({ ...draft, end })} />
          </label>
          <Button type="submit" size="sm" disabled={invalidRange}>Apply range</Button>
          {invalidRange && <p role="alert" className="basis-full text-sm text-destructive">Choose an end date on or after the start date.</p>}
        </form>
      )}
    </section>
    {user.isPending ? <p role="status">Loading analytics…</p>
      : user.isError || !currency ? <div role="alert">
        <p>Profile currency is unavailable.</p>
        <Button type="button" onClick={() => void user.refetch()}>Retry</Button>
      </div>
      : analytics.isError ? <div role="alert">
        <p>Could not load analytics.</p>
        <Button type="button" onClick={() => void analytics.refetch()}>Retry</Button>
      </div>
      : analytics.isPending ? <p role="status">Loading analytics…</p>
      : <AnalyticsCharts report={buildAnalytics(analytics.data, range)} range={range} currency={currency} />}
  </>;
}
