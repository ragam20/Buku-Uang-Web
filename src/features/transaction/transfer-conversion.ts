import type { CurrencyCode } from "@/config/currencies";

export function getDummyExchangeRate(source: CurrencyCode, destination: CurrencyCode): string | null {
  if (source === "USD" && destination === "IDR") return "18000";
  if (source === "IDR" && destination === "USD") return "0.000055555555555556";
  return null;
}

export function parseExchangeRate(value: string): string | null {
  const rate = value.trim().replace(",", ".");
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(rate)) return null;
  const numericRate = Number(rate);
  return Number.isFinite(numericRate) && numericRate > 0 ? rate : null;
}

export function calculateReceivedAmount(amount: string, rate: string, decimalPlaces: number): number | null {
  const [amountWhole, amountFraction = ""] = amount.split(".");
  const [rateWhole, rateFraction = ""] = rate.split(".");
  const scale = 10 ** decimalPlaces;
  const divisor = 10n ** BigInt(amountFraction.length + rateFraction.length);
  const product = BigInt(amountWhole + amountFraction) * BigInt(rateWhole + rateFraction) * BigInt(scale);
  // Round once in the destination's minor units to avoid errors at decimal midpoints.
  const minorUnits = (product + divisor / 2n) / divisor;
  if (minorUnits === 0n || minorUnits > BigInt(Number.MAX_SAFE_INTEGER)) return null;

  const received = Number(minorUnits) / scale;
  return BigInt(Math.round(received * scale)) === minorUnits ? received : null;
}
