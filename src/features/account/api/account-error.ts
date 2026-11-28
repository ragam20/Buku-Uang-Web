import { ApiErrorResponse } from "@/types/api-response";

export function accountErrorMessage(error: unknown, fallback: string) {
  return (error instanceof ApiErrorResponse && error.message) || fallback;
}
