export interface AnalyticsLineItem {
  id: string;
  name: string;
  price: number;
  quantity?: number;
  category?: string;
}

function getAnalyticsWindow(): (Window & {
  gtag?: (...args: any[]) => void;
  fbq?: (...args: any[]) => void;
  dataLayer?: Array<Record<string, any>>;
}) | null {
  if (typeof window === 'undefined') return null;
  if (window.location.pathname.startsWith('/admin')) return null;
  return window as any;
}

function emitEvent(
  eventName: string,
  params: Record<string, any>,
  metaEventName?: string,
  metaParams?: Record<string, any>
) {
  const win = getAnalyticsWindow();
  if (!win) return;

  try {
    if (typeof win.gtag === 'function') {
      win.gtag('event', eventName, params);
    } else if (Array.isArray(win.dataLayer)) {
      win.dataLayer.push({ event: eventName, ecommerce: params });
    }

    if (metaEventName && typeof win.fbq === 'function') {
      win.fbq('track', metaEventName, metaParams || params);
    }
  } catch {
    // Never let analytics failures interrupt storefront actions
  }
}

export function trackPageView(pathWithQuery: string) {
  const win = getAnalyticsWindow();
  if (!win) return;
  try {
    if (typeof win.gtag === 'function') {
      win.gtag('event', 'page_view', {
        page_path: pathWithQuery,
        page_location: win.location.href,
        page_title: document.title,
      });
    }
    if (typeof win.fbq === 'function') {
      win.fbq('track', 'PageView');
    }
  } catch {
    // ignore
  }
}

export function trackViewItem(item: AnalyticsLineItem) {
  const price = Number(item.price || 0);
  emitEvent(
    'view_item',
    {
      currency: 'EUR',
      value: price,
      items: [
        {
          item_id: item.id,
          item_name: item.name,
          item_category: item.category || 'Skincare',
          price,
          quantity: 1,
        },
      ],
    },
    'ViewContent',
    {
      content_ids: [item.id],
      content_name: item.name,
      content_type: 'product',
      currency: 'EUR',
      value: price,
    }
  );
}

export function trackAddToCart(item: AnalyticsLineItem) {
  const quantity = Math.max(1, Number(item.quantity || 1));
  const price = Number(item.price || 0);
  const value = price * quantity;
  emitEvent(
    'add_to_cart',
    {
      currency: 'EUR',
      value,
      items: [
        {
          item_id: item.id,
          item_name: item.name,
          item_category: item.category || 'Skincare',
          price,
          quantity,
        },
      ],
    },
    'AddToCart',
    {
      content_ids: [item.id],
      content_name: item.name,
      content_type: 'product',
      currency: 'EUR',
      value,
    }
  );
}

export function trackBeginCheckout(items: AnalyticsLineItem[], value: number) {
  if (!items.length) return;
  const normalized = items.map((item) => ({
    item_id: item.id,
    item_name: item.name,
    item_category: item.category || 'Skincare',
    price: Number(item.price || 0),
    quantity: Math.max(1, Number(item.quantity || 1)),
  }));

  emitEvent(
    'begin_checkout',
    {
      currency: 'EUR',
      value: Number(value || 0),
      items: normalized,
    },
    'InitiateCheckout',
    {
      content_ids: normalized.map((i) => i.item_id),
      num_items: normalized.reduce((sum, i) => sum + i.quantity, 0),
      currency: 'EUR',
      value: Number(value || 0),
    }
  );
}

export function trackPurchase(params: {
  orderNumber: string;
  value: number;
  shipping?: number;
  items: AnalyticsLineItem[];
}) {
  const win = getAnalyticsWindow();
  if (!win || !params.orderNumber) return;

  const dedupeKey = `orelli_tracked_order_${params.orderNumber}`;
  try {
    if (win.sessionStorage.getItem(dedupeKey)) {
      return;
    }
    win.sessionStorage.setItem(dedupeKey, '1');
  } catch {
    // ignore storage restriction
  }

  const normalized = params.items.map((item) => ({
    item_id: item.id,
    item_name: item.name,
    item_category: item.category || 'Skincare',
    price: Number(item.price || 0),
    quantity: Math.max(1, Number(item.quantity || 1)),
  }));

  emitEvent(
    'purchase',
    {
      transaction_id: params.orderNumber,
      currency: 'EUR',
      value: Number(params.value || 0),
      shipping: Number(params.shipping || 0),
      items: normalized,
    },
    'Purchase',
    {
      content_ids: normalized.map((i) => i.item_id),
      content_type: 'product',
      num_items: normalized.reduce((sum, i) => sum + i.quantity, 0),
      currency: 'EUR',
      value: Number(params.value || 0),
    }
  );
}
