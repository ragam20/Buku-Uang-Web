import type { CurrencyCode } from "@/config/currencies";
import { privateApi } from "@/lib/axios";
import type { GetExchangeRateResponse } from "@/types/response";
import { parseExchangeRate } from "../transfer-conversion";

export async function getExchangeRate(base: CurrencyCode, quote: CurrencyCode, signal: AbortSignal) {
  const { data } = await privateApi.get<GetExchangeRateResponse>("/exchange-rates", { params: { base, quote }, signal });
  const rate = data?.success && data.data?.base === base && data.data.quote === quote
    && typeof data.data.rate === "string" && parseExchangeRate(data.data.rate);
  if (!rate) throw new Error("Could not load exchange rate");
  return rate;
}
