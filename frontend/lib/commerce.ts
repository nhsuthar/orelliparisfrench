/**
 * Catalog-only mode flag. Set NEXT_PUBLIC_COMMERCE_ENABLED="true" to re-enable bag & checkout UI.
 */
export const isCommerceEnabled = process.env.NEXT_PUBLIC_COMMERCE_ENABLED === 'true';

/**
 * Builds the Contact Concierge link, optionally pre-selecting a formulation name.
 */
export function buildConciergeHref(productName?: string): string {
  const clean = String(productName || '').trim();
  if (!clean) return '/contact';
  return `/contact?product=${encodeURIComponent(clean)}`;
}
