import { privateApi } from "@/lib/axios";
import { ledgerEntryPageSchema, type ListLedgerEntriesResponse } from "@/types/response";

type LedgerListParams = {
  page: number;
  limit: number;
};

export async function listLedgerEntries(params: LedgerListParams, signal: AbortSignal) {
  const { data } = await privateApi.get<ListLedgerEntriesResponse>("/ledger-entries", { params, signal });
  const result = ledgerEntryPageSchema.parse(data);
  return { entries: result.data, pagination: result.meta.pagination };
}
