import { useId, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { DateInput } from "@/components/date-input";
import { FilterBox } from "@/components/filter-box";
import { PaginationControls } from "@/components/pagination-controls";
import { SortBy } from "@/components/sort-by";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Typography } from "@/components/ui/typography";
import type { LedgerEntry, LedgerEntryType } from "@/types/entity";
import { ledgerEntryTypeSchema } from "@/types/response";
import { listLedgerEntries, type LedgerFilters } from "../api/list-ledger-entries";

const pageSize = 15;

const ledgerTypes: Record<LedgerEntryType, { label: string; amountClassName: string }> = {
  income: { label: "Income", amountClassName: "text-success" },
  expense: { label: "Expense", amountClassName: "text-destructive" },
  transfer: { label: "Transfer", amountClassName: "text-info" },
  balance_adjustment: { label: "Balance adjustment", amountClassName: "text-info" },
};

const typeOptions = [
  { label: "All types", value: "all" } as const,
  ...ledgerEntryTypeSchema.options.map((value) => ({ label: ledgerTypes[value].label, value })),
];

const sortOptions = [
  { label: "Newest first", value: "desc" },
  { label: "Oldest first", value: "asc" },
] as const;

type SortOrder = (typeof sortOptions)[number]["value"];

function LedgerControls({
  sortBy,
  onSortChange,
  onFiltersChange,
}: {
  sortBy: SortOrder;
  onSortChange: (value: SortOrder) => void;
  onFiltersChange: (filters: LedgerFilters) => void;
}) {
  const id = useId();
  const [type, setType] = useState<LedgerEntryType | "all">("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const invalidRange = Boolean(from && to && from > to);

  const applyFilters = (query: string) => onFiltersChange({
    search: query.trim() || undefined,
    fromDate: from || undefined,
    toDate: to || undefined,
    type: type === "all" ? undefined : type,
  });

  const resetFilters = () => {
    setType("all");
    setFrom("");
    setTo("");
    onFiltersChange({});
  };

  return <div className="flex items-center gap-3">
    <SortBy
      options={sortOptions}
      value={sortBy}
      onChange={onSortChange}
      label="Sort by date"
      className="w-full data-placeholder:text-ink"
    />
    <FilterBox
      triggerClassName="w-12 px-0 @xl:w-28"
      searchLabel="Search by account name"
      onApply={applyFilters}
      onReset={resetFilters}
    >
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid gap-2">
          <Typography as="label" variant="label-md" htmlFor={`${id}-from`}>From</Typography>
          <DateInput id={`${id}-from`} label="Choose start date" value={from} onChange={setFrom} />
        </div>
        <div className="grid gap-2">
          <Typography as="label" variant="label-md" htmlFor={`${id}-to`}>To</Typography>
          <DateInput id={`${id}-to`} label="Choose end date" value={to} onChange={setTo} />
        </div>
      </div>
      {invalidRange && <Typography as="p" variant="body-sm" role="alert" className="text-destructive">
        To date must be on or after From date.
      </Typography>}
      <div className="grid gap-2">
        <Typography as="label" variant="label-md" htmlFor={`${id}-type`}>Type</Typography>
        <Select items={typeOptions} value={type} onValueChange={(value) => {
          if (value !== null) setType(value);
        }}>
          <SelectTrigger id={`${id}-type`} className="w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            {typeOptions.map(({ label, value }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
    </FilterBox>
  </div>;
}

export function ListLedgerEntries({ sessionVersion }: { sessionVersion: number }) {
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<SortOrder>("desc");
  const [filters, setFilters] = useState<LedgerFilters>({});
  const params = { ...filters, sortBy, page, limit: pageSize };
  const query = useQuery({
    queryKey: ["ledger-entries", sessionVersion, params],
    queryFn: ({ signal }) => listLedgerEntries(params, signal),
    networkMode: "always",
    refetchOnMount: "always",
    placeholderData: keepPreviousData,
  });

  const totalPages = query.data?.pagination.totalPages ?? 0;
  const lastPage = Math.max(1, totalPages);
  const isPageOutOfRange = query.isSuccess && !query.isPlaceholderData && page > lastPage;
  if (isPageOutOfRange && !query.isFetching) setPage(lastPage);

  const loading = query.isPending || query.isPlaceholderData || isPageOutOfRange;

  return <>
    <section aria-label="Ledger entries" className="data-panel px-4">
      <div className="flex flex-col gap-3 py-4 @xl:flex-row @xl:items-center @xl:justify-between">
        <Typography as="h2" variant="heading-sm">Ledger entries</Typography>
        <LedgerControls
          sortBy={sortBy}
          onSortChange={(value) => {
            setSortBy(value);
            setPage(1);
          }}
          onFiltersChange={(value) => {
            setFilters(value);
            setPage(1);
          }}
        />
      </div>

      {loading && <Typography as="p" variant="body-md" role="status">Loading ledger entries…</Typography>}
      {query.isError && (
        <div className="flex flex-wrap items-center gap-3 pb-4">
          <Typography as="p" variant="body-sm" role="alert" className="text-destructive">
            Could not load balance history.
          </Typography>
          <Button type="button" variant="outline" disabled={query.isFetching} onClick={() => void query.refetch()}>
            Retry
          </Button>
        </div>
      )}
      {query.isSuccess && !loading && (
        query.data.entries.length === 0
          ? <Typography as="p" variant="body-md" className="py-8 text-center">No ledger entries yet.</Typography>
          : <LedgerTable entries={query.data.entries} />
      )}
    </section>

    <PaginationControls
      currentPage={page}
      totalPages={totalPages}
      onPageChange={setPage}
      siblingCount={0}
      className="[&_ul]:flex-wrap [&_ul]:justify-center"
    />
  </>;
}

function LedgerTable({ entries }: { entries: LedgerEntry[] }) {
  return <Table
    className="block text-base @2xl:table @2xl:table-fixed"
    containerProps={{
      role: "region",
      "aria-label": "Ledger entries table",
      tabIndex: 0,
      className: "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink",
    }}
  >
    <TableHeader className="sr-only @2xl:not-sr-only @2xl:table-header-group">
      <TableRow className="border-ink bg-background hover:bg-background">
        <TableHead scope="col" className="px-3 font-semibold">Date</TableHead>
        <TableHead scope="col" className="px-3 font-semibold">Account</TableHead>
        <TableHead scope="col" className="px-3 font-semibold">Type</TableHead>
        <TableHead scope="col" className="w-1/3 px-3 text-right font-semibold">Amount</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody className="block border-t border-ink/20 @2xl:table-row-group">
      {entries.map(({ id, account, amount, transaction }) => {
        const { code, decimalPlaces } = account.currency;
        const { label, amountClassName } = ledgerTypes[transaction.type];
        const formattedAmount = new Intl.NumberFormat("id-ID", {
          minimumFractionDigits: decimalPlaces,
          maximumFractionDigits: Math.max(decimalPlaces, 4),
          signDisplay: "exceptZero",
        }).format(amount as Intl.StringNumericLiteral);

        return <TableRow key={id} className="grid grid-cols-[minmax(6rem,1fr)_fit-content(68%)] items-baseline gap-x-2 gap-y-1 border-ink/20 py-3 @2xl:table-row">
          <TableCell className="row-start-2 p-0 text-sm text-muted-foreground whitespace-normal @2xl:p-3 @2xl:text-base">
            <time dateTime={transaction.transactionDate}>{format(parseISO(transaction.transactionDate), "dd MMM yyyy")}</time>
          </TableCell>
          <TableCell className="row-start-1 p-0 font-semibold wrap-anywhere whitespace-normal @2xl:p-3">{account.name}</TableCell>
          <TableCell className="col-start-2 row-start-2 p-0 text-right text-sm text-muted-foreground whitespace-normal @2xl:p-3 @2xl:text-left @2xl:text-base">{label}</TableCell>
          <TableCell className="col-start-2 row-start-1 p-0 text-right whitespace-normal @2xl:p-3">
            <Typography variant="numeric-sm" className={amountClassName}>
              {formattedAmount} <span className="text-sm font-medium">{code}</span>
            </Typography>
          </TableCell>
        </TableRow>;
      })}
    </TableBody>
  </Table>;
}
