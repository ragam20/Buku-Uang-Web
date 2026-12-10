import { privateApi } from "@/lib/axios";
import type { LedgerEntryType } from "@/types/entity";
import { ledgerEntryPageSchema, type ListLedgerEntriesResponse } from "@/types/response";

export type LedgerFilters = {
  fromDate?: string;
  toDate?: string;
  type?: LedgerEntryType;
  search?: string;
};

type LedgerListParams = LedgerFilters & {
  page: number;
  limit: number;
  sortBy: "asc" | "desc";
};

export async function listLedgerEntries(params: LedgerListParams, signal: AbortSignal) {
  const { data } = await privateApi.get<ListLedgerEntriesResponse>("/ledger-entries", { params, signal });
  const result = ledgerEntryPageSchema.parse(data);
  return { entries: result.data, pagination: result.meta.pagination };
}
