/** Number formatting for blocks. The reader's own locale is used. */

/** A money amount. An unknown currency code falls back to the code written before the number. */
export function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat(undefined, { currency: currency.toUpperCase(), maximumFractionDigits: 2, style: "currency" }).format(amount);
  } catch {
    return `${currency} ${formatNumber(amount)}`;
  }
}

export function formatNumber(value: number, digits = 2): string {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: digits }).format(value);
}
