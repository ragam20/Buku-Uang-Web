export function parseExchangeRate(value: string): string | null {
  const rate = value.trim().replace(",", ".");
  return /^(?:\d{1,15}(?:\.\d{0,18})?|\.\d{1,18})$/.test(rate) && /[1-9]/.test(rate) ? rate : null;
}

export function calculateReceivedAmount(amount: string, rate: string, decimalPlaces: number): `${number}` | null {
  const converted = calculateConvertedAmount(amount, rate, decimalPlaces);
  if (!/[1-9]/.test(converted) || converted.split(".")[0].length > 16) return null;
  return converted;
}

export function calculateConvertedAmount(amount: string, rate: string, decimalPlaces: number): `${number}` {
  const [amountWhole, amountFraction = ""] = amount.split(".");
  const [rateWhole, rateFraction = ""] = rate.split(".");
  const scale = 10 ** decimalPlaces;
  const divisor = 10n ** BigInt(amountFraction.length + rateFraction.length);
  const product = BigInt(amountWhole + amountFraction) * BigInt(rateWhole + rateFraction) * BigInt(scale);
  // Round once in the destination's minor units to avoid errors at decimal midpoints.
  const minorUnits = (product + divisor / 2n) / divisor;

  const digits = minorUnits.toString().padStart(decimalPlaces + 1, "0");
  return (decimalPlaces ? `${digits.slice(0, -decimalPlaces)}.${digits.slice(-decimalPlaces)}` : digits) as `${number}`;
}
