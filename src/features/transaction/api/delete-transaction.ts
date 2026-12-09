import { privateApi } from "@/lib/axios";
import { deletedTransactionSchema, type DeleteTransactionResponse } from "@/types/response";

export async function deleteTransaction(id: string) {
  const { data } = await privateApi.delete<DeleteTransactionResponse>(`/transactions/${id}`);
  const { data: deleted } = deletedTransactionSchema.parse(data);
  if (deleted.id !== id) throw new Error("Delete response did not match the requested transaction.");
  return deleted;
}
