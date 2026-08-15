export const CHECKOUT_LAST_ORDER_KEY = 'greenmate_last_order';

/**
 * @param {{ message?: string; totalCheckout?: number }} order
 */
export function persistLastOrder(order) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(CHECKOUT_LAST_ORDER_KEY, JSON.stringify(order));
  } catch {
    // ignore
  }
}

/**
 * @returns {{ message?: string; totalCheckout?: number } | null}
 */
export function readLastOrder() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(CHECKOUT_LAST_ORDER_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearLastOrder() {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(CHECKOUT_LAST_ORDER_KEY);
  } catch {
    // ignore
  }
}
