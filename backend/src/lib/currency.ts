export const STORE_CURRENCY = 'EUR';
export const STORE_CURRENCY_SYMBOL = '€';
export const STORE_LOCALE = 'en-FR';

/**
 * Formats a numeric amount in EUR for emails and PDF invoices.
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
