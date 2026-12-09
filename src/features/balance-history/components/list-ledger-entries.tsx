import { useId, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { DateInput } from "@/components/date-input";
import { FilterBox } from "@/components/filter-box";
import { PaginationControls } from "@/components/pagination-controls";
import { SortBy } from "@/components/sort-by";
import { SpacerY } from "@/components/space";
import { Button, buttonVariants } from "@/components/ui/button";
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
  transfer: { label: "Transfer", amountClassName: "text-blue-700" },
  balance_adjustment: { label: "Balance adjustment", amountClassName: "text-blue-700" },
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

  return <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
    <SortBy
      options={sortOptions}
      value={sortBy}
      onChange={onSortChange}
      label="Sort by date"
      className={buttonVariants({ variant: "outline", className: "w-full data-placeholder:text-ink sm:min-w-40" })}
    />
    <FilterBox
      showTriggerIcon
      triggerClassName="w-full sm:w-auto"
      searchLabel="Search by account name"
      onApply={applyFilters}
      onReset={resetFilters}
      applyDisabled={invalidRange}
    >
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid gap-1">
          <Typography as="label" variant="label-md" htmlFor={`${id}-from`}>From</Typography>
          <DateInput id={`${id}-from`} label="Choose start date" value={from} onChange={setFrom} />
        </div>
        <div className="grid gap-1">
          <Typography as="label" variant="label-md" htmlFor={`${id}-to`}>To</Typography>
          <DateInput id={`${id}-to`} label="Choose end date" value={to} onChange={setTo} />
        </div>
      </div>
      {invalidRange && <Typography as="p" variant="body-sm" role="alert" className="text-destructive">
        To date must be on or after From date.
      </Typography>}
      <div className="grid gap-1">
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
    <section aria-label="Ledger entries" className="min-w-0 border-2 bg-white px-4 py-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Typography as="h2" variant="heading-sm">List</Typography>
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

      <SpacerY />

      {loading && <Typography as="p" variant="body-md" role="status">Loading ledger entries…</Typography>}
      {query.isError && (
        <div className="flex flex-wrap items-center gap-3">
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
          ? <Typography as="p" variant="body-md" className="text-center">No ledger entries yet.</Typography>
          : <LedgerTable entries={query.data.entries} />
      )}
    </section>

    <SpacerY />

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
    className="text-base"
    containerProps={{
      role: "region",
      "aria-label": "Ledger entries table",
      tabIndex: 0,
      className: "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink",
    }}
  >
    <TableHeader>
      <TableRow className="border-ink hover:bg-transparent">
        <TableHead scope="col" className="px-3 font-semibold">Date</TableHead>
        <TableHead scope="col" className="px-3 font-semibold">Account</TableHead>
        <TableHead scope="col" className="px-3 font-semibold">Type</TableHead>
        <TableHead scope="col" className="px-3 text-right font-semibold">Amount</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {entries.map(({ id, account, amount, transaction }) => {
        const { code, decimalPlaces } = account.currency;
        const { label, amountClassName } = ledgerTypes[transaction.type];
        const formattedAmount = new Intl.NumberFormat("id-ID", {
          minimumFractionDigits: decimalPlaces,
          maximumFractionDigits: Math.max(decimalPlaces, 4),
          signDisplay: "exceptZero",
        }).format(amount as Intl.StringNumericLiteral);

        return <TableRow key={id} className="border-ink/20">
          <TableCell className="px-3 py-3">
            <time dateTime={transaction.transactionDate}>{format(parseISO(transaction.transactionDate), "dd MMM yyyy")}</time>
          </TableCell>
          <TableCell className="px-3 py-3 wrap-anywhere whitespace-normal">{account.name}</TableCell>
          <TableCell className="px-3 py-3 whitespace-normal">{label}</TableCell>
          <TableCell className={`px-3 py-3 text-right tabular-nums ${amountClassName}`}>{formattedAmount} {code}</TableCell>
        </TableRow>;
      })}
    </TableBody>
  </Table>;
}
