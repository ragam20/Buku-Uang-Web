export const supportedCurrencies = [
  { code: "IDR", name: "Indonesian Rupiah", symbol: "Rp", decimalPlaces: 0 },
  { code: "USD", name: "US Dollar", symbol: "$", decimalPlaces: 2 },
] as const;

export type CurrencyCode = (typeof supportedCurrencies)[number]["code"];

export function isSupportedCurrencyCode(code: unknown): code is CurrencyCode {
  return supportedCurrencies.some((currency) => currency.code === code);
}
