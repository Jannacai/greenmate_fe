/**
 * Giỏ khách — localStorage (client-only).
 * Chỉ lưu skuId / quantity / meta hiển thị — không token, không mirror server cart.
 */

import { summarizeCartItems } from '@/lib/mappers/cart';
import { resolveCartItemHrefFromMeta } from '@/lib/cart/cartItemHref';
import {
  CART_BULK_ORDER_MESSAGE,
  CART_LINE_MAX_QUANTITY,
  CART_TOTAL_MAX_QUANTITY,
  computeNextCartTotalQuantity,
} from '@/lib/cart/cartLimits';

const STORAGE_KEY = 'greenmate_guest_cart';
const MAX_LINES = 50;
const MAX_QTY = CART_LINE_MAX_QUANTITY;
const listeners = new Set();

/**
 * @typedef {Object} GuestCartLine
 * @property {string} productId
 * @property {string} skuId
 * @property {string} shopId
 * @property {number} quantity
 * @property {string} name
 * @property {string} variantLabel
 * @property {string} image
 * @property {number} price
 * @property {number | null} [originalPrice]
 * @property {string} [productSlug]
 * @property {string} [productCategorySlug]
 * @property {string} [href]
 */

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function emitGuestCartChange() {
  listeners.forEach((listener) => listener());
}

/** @returns {GuestCartLine[]} */
function readLines() {
  if (!canUseStorage()) return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((line) => line?.skuId && line?.productId);
  } catch {
    return [];
  }
}

/** @param {GuestCartLine[]} lines */
function writeLines(lines) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines.slice(0, MAX_LINES)));
  emitGuestCartChange();
}

/** @param {GuestCartLine[]} lines */
function toMiniItems(lines) {
  return lines.map((line) => ({
    productId: line.productId,
    skuId: line.skuId,
    shopId: line.shopId,
    name: line.name,
    variantLabel: line.variantLabel ?? '',
    image: line.image ?? '',
    href: resolveCartItemHrefFromMeta({
      productSlug: line.productSlug,
      productCategorySlug: line.productCategorySlug,
      href: line.href,
    }),
    price: Number(line.price ?? 0),
    originalPrice: line.originalPrice != null && line.originalPrice > line.price
      ? Number(line.originalPrice)
      : null,
    quantity: Number(line.quantity ?? 1),
  }));
}

/**
 * @param {Omit<GuestCartLine, 'quantity'> & { quantity: number }} line
 */
export function addGuestCartLine(line) {
  const items = readLines();
  const idx = items.findIndex((row) => row.skuId === line.skuId);

  const nextLineQty = idx >= 0
    ? Math.min(MAX_QTY, items[idx].quantity + line.quantity)
    : Math.min(MAX_QTY, line.quantity);

  if (computeNextCartTotalQuantity(
    items.map((row) => ({ skuId: row.skuId, quantity: row.quantity })),
    line.skuId,
    nextLineQty,
  ) > CART_TOTAL_MAX_QUANTITY) {
    return {
      ...getGuestCartSummary(),
      error: CART_BULK_ORDER_MESSAGE,
    };
  }

  if (idx >= 0) {
    items[idx] = {
      ...items[idx],
      ...line,
      quantity: nextLineQty,
    };
  } else {
    items.push({
      ...line,
      quantity: nextLineQty,
    });
  }

  writeLines(items);
  return getGuestCartSummary();
}

/**
 * @param {string} skuId
 */
export function removeGuestCartLine(skuId) {
  const items = readLines().filter((row) => row.skuId !== skuId);
  writeLines(items);
  return getGuestCartSummary();
}

/**
 * @param {string} skuId
 * @param {number} quantity
 */
/**
 * Đổi SKU dòng giỏ khách — gộp số lượng nếu SKU mới đã có trong giỏ.
 *
 * @param {string} oldSkuId
 * @param {Omit<GuestCartLine, 'quantity'>} newLine
 */
export function swapGuestCartLineVariant(oldSkuId, newLine) {
  let items = readLines();
  const oldIdx = items.findIndex((row) => row.skuId === oldSkuId);
  if (oldIdx < 0) return getGuestCartSummary();

  const quantity = items[oldIdx].quantity;
  items = items.filter((row) => row.skuId !== oldSkuId);

  const newIdx = items.findIndex((row) => row.skuId === newLine.skuId);
  const nextLineQty = newIdx >= 0
    ? Math.min(MAX_QTY, items[newIdx].quantity + quantity)
    : quantity;

  if (computeNextCartTotalQuantity(
    items.map((row) => ({ skuId: row.skuId, quantity: row.quantity })),
    newLine.skuId,
    nextLineQty,
  ) > CART_TOTAL_MAX_QUANTITY) {
    return {
      ...getGuestCartSummary(),
      error: CART_BULK_ORDER_MESSAGE,
    };
  }

  if (newIdx >= 0) {
    items[newIdx] = {
      ...items[newIdx],
      ...newLine,
      quantity: nextLineQty,
    };
  } else {
    items.push({
      ...newLine,
      quantity: nextLineQty,
    });
  }

  writeLines(items);
  return getGuestCartSummary();
}

export function updateGuestCartQuantity(skuId, quantity) {
  const qty = Math.max(0, Math.min(MAX_QTY, Number(quantity) || 0));
  let items = readLines();
  const idx = items.findIndex((row) => row.skuId === skuId);

  if (idx < 0) return getGuestCartSummary();

  if (qty > 0 && computeNextCartTotalQuantity(
    items.map((row) => ({ skuId: row.skuId, quantity: row.quantity })),
    skuId,
    qty,
  ) > CART_TOTAL_MAX_QUANTITY) {
    return {
      ...getGuestCartSummary(),
      error: CART_BULK_ORDER_MESSAGE,
    };
  }

  if (qty === 0) {
    items = items.filter((row) => row.skuId !== skuId);
  } else {
    items[idx] = { ...items[idx], quantity: qty };
  }

  writeLines(items);
  return getGuestCartSummary();
}

/**
 * Cập nhật giá đã đồng bộ từ server (guest cart).
 * @param {Array<{ skuId: string, price: number, originalPrice: number | null }>} updates
 */
export function applyGuestCartLinePrices(updates) {
  if (!updates?.length) return getGuestCartSummary();

  const bySku = new Map(updates.map((row) => [row.skuId, row]));
  const items = readLines().map((line) => {
    const patch = bySku.get(line.skuId);
    if (!patch) return line;
    return {
      ...line,
      shopId: patch.shopId?.trim() ? String(patch.shopId) : line.shopId,
      price: Number(patch.price ?? line.price),
      originalPrice: patch.originalPrice != null ? Number(patch.originalPrice) : null,
    };
  });

  writeLines(items);
  return getGuestCartSummary();
}

export function clearGuestCart() {
  if (!canUseStorage()) return;
  window.localStorage.removeItem(STORAGE_KEY);
  emitGuestCartChange();
}

export function getGuestCartSummary() {
  return summarizeCartItems(toMiniItems(readLines()));
}

export function getGuestCartSnapshotKey() {
  if (!canUseStorage()) return '';
  return window.localStorage.getItem(STORAGE_KEY) ?? '';
}

/**
 * Payload gửi server khi merge sau login.
 * @returns {Array<{ productId: string, sku_id: string, shopId: string, quantity: number }>}
 */
export function getGuestCartLinesForMerge() {
  return readLines().map((line) => ({
    productId: line.productId,
    sku_id: line.skuId,
    shopId: line.shopId,
    quantity: line.quantity,
  }));
}

/**
 * Meta hiển thị guest cart — merge vào Zustand trước khi đồng bộ server sau login.
 * @returns {Record<string, import('@/lib/mappers/cart').CartItemMeta>}
 */
export function getGuestCartDisplayMetaBySku() {
  return Object.fromEntries(
    readLines().map((line) => [
      line.skuId,
      {
        image: line.image ?? '',
        variantLabel: line.variantLabel ?? '',
        originalPrice: line.originalPrice != null ? Number(line.originalPrice) : undefined,
        productSlug: line.productSlug ?? '',
        productCategorySlug: line.productCategorySlug ?? '',
        href: line.href ?? '',
      },
    ]),
  );
}

export function hasGuestCartLines() {
  return readLines().length > 0;
}

/**
 * Subscribe guest cart changes for Soft Nav and cross-tab consistency.
 *
 * @param {() => void} listener
 * @returns {() => void}
 */
export function subscribeGuestCart(listener) {
  listeners.add(listener);

  const onStorage = (event) => {
    if (event.key === STORAGE_KEY) {
      listener();
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', onStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', onStorage);
    }
  };
}
