import { useState } from "react";
import { PaginationControls } from "@/components/pagination-controls";
import { SearchField } from "@/components/search-field";
import { DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Typography } from "@/components/ui/typography";

const pageSize = 5;

type CategoryDetailDialogProps = {
  title: string;
  type: "income" | "expense";
  total: string;
  categoryLimit: number;
  ranked: { id: string; name: string; amount: string; share: string }[];
};

export function CategoryDetailDialog({ title, type, total, categoryLimit, ranked }: CategoryDetailDialogProps) {
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("All");
  const [page, setPage] = useState(1);
  const top = `Top ${categoryLimit}`;
  const groups = ["All", top, "Others"];
  const rows = group === top ? ranked.slice(0, categoryLimit)
    : group === "Others" ? ranked.slice(categoryLimit) : ranked;
  const query = search.trim().toLowerCase();
  const filtered = rows.filter(row => row.name.toLowerCase().includes(query));
  const start = (page - 1) * pageSize;
  const visible = filtered.slice(start, start + pageSize);

  return <>
    <div className="border-b-2 border-ink py-3 pr-12 pl-4">
      <DialogTitle><Typography as="span" variant="heading-sm">{title}</Typography></DialogTitle>
      <Typography variant="body-sm">Total {type}</Typography>
      <Typography variant="numeric-md">{total}</Typography>
    </div>
    <div className="min-h-0 overflow-y-auto overscroll-contain px-2">
      <div className="grid grid-cols-1 gap-2 px-2 py-4 min-[400px]:grid-cols-[minmax(0,1fr)_7rem]">
        <SearchField label="Search categories" value={search} showSearchButton={false}
          className="min-h-[46px]" onChange={value => {
            setSearch(value);
            setPage(1);
          }} />
        <Select value={group} onValueChange={value => {
          if (value === null) return;
          setGroup(value);
          setPage(1);
        }}>
          <SelectTrigger aria-label="Category group" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end" alignItemWithTrigger={false}>
            {groups.map(option => <SelectItem key={option} value={option}>{option}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <Table containerProps={{ className: "overflow-visible" }}>
        <TableHeader className="sticky top-0 bg-white">
          <TableRow>
            <TableHead>Category</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            <TableHead className="text-right">Share</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visible.map(({ id, name, amount, share }) => (
            <TableRow key={id}>
              <TableCell className="wrap-anywhere whitespace-normal">{name}</TableCell>
              <TableCell className="text-right tabular-nums">{amount}</TableCell>
              <TableCell className="text-right tabular-nums">{share}</TableCell>
            </TableRow>
          ))}
          {!visible.length && (
            <TableRow>
              <TableCell colSpan={3} className="py-6 text-center whitespace-normal text-muted-foreground">
                No categories match your filters.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
    <div className="grid h-22 content-start gap-1 border-t border-ink/20 px-4 py-2">
      <Typography variant="body-sm" role="status">
        {filtered.length ? `Showing ${start + 1}–${start + visible.length} of ${filtered.length}` : "0 categories"}
      </Typography>
      <PaginationControls currentPage={page} totalPages={Math.ceil(filtered.length / pageSize)} onPageChange={setPage} />
    </div>
  </>;
}
