import type { UseQueryResult } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Typography } from "@/components/ui/typography";
import type { CategoryType } from "../api/category-schemas";
import type { listCategoryTypes } from "../api/list-category-types";

type CategoryTypeFieldProps = {
  id: string;
  value: CategoryType;
  onChange: (value: CategoryType) => void;
  disabled: boolean;
  query: UseQueryResult<Awaited<ReturnType<typeof listCategoryTypes>>>;
};

export function CategoryTypeField({ id, value, onChange, disabled, query }: CategoryTypeFieldProps) {
  const options = query.data ?? [];

  return (
    <div className="flex flex-col gap-2">
      <Typography as="label" variant="label-md" htmlFor={id}>Type</Typography>
      <Select items={options} value={value} onValueChange={(next) => { if (next) onChange(next); }} disabled={disabled || !query.data}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder="Choose a type" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {options.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
          </SelectGroup>
        </SelectContent>
      </Select>
      {query.isPending && <Typography as="p" variant="body-sm" role="status">Loading category types…</Typography>}
      {query.isError && (
        <div className="flex items-center gap-2">
          <Typography as="p" variant="body-sm" role="alert" className="text-destructive">Could not load category types.</Typography>
          <Button type="button" variant="outline" size="sm" disabled={query.isFetching} onClick={() => void query.refetch()}>Retry</Button>
        </div>
      )}
    </div>
  );
}
