import { useEffect, useMemo, useRef, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox";
import type { CategoryType } from "@/features/category/api/category-schemas";
import { categoryQueryKey, listCategories } from "@/features/category/api/list-categories";
import { useAuthStore } from "@/lib/stores/auth.store";
import type { CategoryTypesResponse } from "@/types/response";

type SearchableCategorySelectProps = {
  id: string;
  type: CategoryType;
  value: CategoryTypesResponse | null;
  onValueChange: (value: CategoryTypesResponse | null) => void;
};

export function SearchableCategorySelect({ id, type, value, onValueChange }: SearchableCategorySelectProps) {
  const sessionVersion = useAuthStore((state) => state.sessionVersion);
  const searchInput = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [search, setSearch] = useState("");
  const trimmedInput = inputValue.trim();
  const searchReady = trimmedInput === search;

  useEffect(() => {
    if (searchReady) return;
    const timeout = window.setTimeout(() => setSearch(trimmedInput), 300);
    return () => window.clearTimeout(timeout);
  }, [searchReady, trimmedInput]);

  const query = useInfiniteQuery({
    queryKey: [...categoryQueryKey(sessionVersion), "picker", type, search],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => listCategories({ type, search: search || undefined, page: pageParam, limit: 10 }, signal),
    networkMode: "always",
    getNextPageParam: ({ pagination }) => pagination.hasNextPage ? pagination.page + 1 : undefined,
    enabled: open && searchReady,
  });
  const items = useMemo(() => {
    if (!searchReady || !query.data) return [];
    const unique = new Map<string, CategoryTypesResponse>();
    for (const page of query.data.pages) {
      for (const { children } of page.folders) {
        for (const category of children) {
          if (category.type === type) unique.set(category.id, { value: category.id, label: category.name });
        }
      }
    }
    return Array.from(unique.values());
  }, [query.data, searchReady, type]);

  const loading = !searchReady || query.isPending;
  const loadFailed = searchReady && query.isError && !query.data;
  const loadMoreFailed = searchReady && query.isFetchNextPageError;

  return (
    <Combobox
      items={items}
      value={value}
      onValueChange={onValueChange}
      inputValue={inputValue}
      onInputValueChange={setInputValue}
      filter={null}
      isItemEqualToValue={(item, selected) => item.value === selected.value}
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) {
          setInputValue("");
          setSearch("");
        }
      }}
    >
      <ComboboxTrigger
        id={id}
        type="button"
        className="flex min-h-[46px] w-full items-center justify-between gap-2 rounded-none border-[1.5px] border-ink bg-transparent py-2 pr-2 pl-2.5 text-left text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-placeholder:text-muted-foreground dark:bg-input/30"
      >
        <span className="truncate">{value ? value.label || "Selected category" : "Choose a category"}</span>
      </ComboboxTrigger>
      <ComboboxContent
        aria-label="Choose a category"
        sideOffset={4}
        className="flex min-w-0 flex-col rounded-none border-[1.5px] border-ink text-sm shadow-none ring-0"
      >
        <div className="shrink-0 border-b border-ink/20 p-2">
          <ComboboxInput
            ref={searchInput}
            showTrigger={false}
            className="min-h-[46px] rounded-none [&>[data-slot=input-group-addon]]:hidden"
            placeholder="Search categories"
            aria-label="Search categories"
            onKeyDown={(event) => {
              if (event.key === "Enter") event.preventDefault();
            }}
          />
        </div>
        <ComboboxEmpty className="justify-start px-3 text-left">
          {loading ? "Loading categories…" : loadFailed ? (
            <div className="flex w-full items-center justify-between gap-2">
              <p className="text-destructive">Could not load categories.</p>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={(event) => {
                  if (event.detail === 0) searchInput.current?.focus();
                  void query.refetch();
                }}
              >
                Retry
              </Button>
            </div>
          ) : "No categories found"}
        </ComboboxEmpty>
        <ComboboxList className="min-h-0">
          {(item: CategoryTypesResponse) => (
            <ComboboxItem key={item.value} value={item} className="rounded-none py-2 pl-2">
              <span className="min-w-0 wrap-break-word">{item.label}</span>
            </ComboboxItem>
          )}
        </ComboboxList>
        {searchReady && query.hasNextPage && (
          <div className="shrink-0 border-t border-ink/20 p-2">
            {loadMoreFailed && <p role="status" className="mb-2 text-destructive">Could not load more categories.</p>}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full"
              disabled={query.isFetching}
              onClick={(event) => {
                if (event.detail === 0) searchInput.current?.focus();
                void query.fetchNextPage({ cancelRefetch: false });
              }}
            >
              {query.isFetchingNextPage ? "Loading…" : loadMoreFailed ? "Retry" : "Load more"}
            </Button>
          </div>
        )}
      </ComboboxContent>
    </Combobox>
  );
}
