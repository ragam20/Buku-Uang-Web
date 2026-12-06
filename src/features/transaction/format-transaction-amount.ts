import type { CurrencyCode } from "@/config/currencies";

const formatters: Record<CurrencyCode, Intl.NumberFormat> = {
  IDR: new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }),
  USD: new Intl.NumberFormat("id-ID", { style: "currency", currency: "USD" }),
};

export function formatTransactionAmount(amount: number | `${number}`, currencyCode: CurrencyCode): string {
  return formatters[currencyCode].format(amount);
}
