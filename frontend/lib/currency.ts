export const STORE_CURRENCY = 'EUR';
export const STORE_CURRENCY_SYMBOL = '€';
export const STORE_LOCALE = 'en-FR';

/**
 * Formats a numeric amount in EUR using English-France formatting (e.g., "€49.00").
 */
export function formatEur(
  amount: number | string | null | undefined,
  decimals = 2
): string {
  const num = Number(amount ?? 0);
  const safeNum = Number.isFinite(num) ? num : 0;
  return `${STORE_CURRENCY_SYMBOL}${safeNum.toLocaleString(STORE_LOCALE, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

/**
 * Formats an ISO or Date value in English-France date format.
 */
export function formatFrDate(date: string | number | Date): string {
  return new Date(date).toLocaleDateString(STORE_LOCALE);
}
