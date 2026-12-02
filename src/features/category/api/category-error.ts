import { ApiErrorResponse } from "@/types/api-response";

export function categoryErrorMessage(error: unknown, fallback: string) {
  return (error instanceof ApiErrorResponse && error.message) || fallback;
}
