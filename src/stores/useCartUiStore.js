import { create } from 'zustand';

/**
 * @typedef {import('@/lib/mappers/cart').CartItemMeta} CartItemMeta
 * @typedef {import('@/lib/mappers/cart').CartMiniItem} CartMiniItem
 */

/**
 * @typedef {Object} AddToCartSuccessPayload
 * @property {string} name
 * @property {string} variantLabel
 * @property {string} [image]
 * @property {number} price
 * @property {number | null} [originalPrice]
 */

/**
 * UI state giỏ hàng — popover, success modal, meta hiển thị SKU, badge tạm.
 *
 * Nguồn sự thật (§V / cartOwnership.js):
 * - Guest: localStorage (`guestCart`)
 * - User: tipjs GET /cart qua Server Action
 * Zustand chỉ mirror tạm sau sync/mutation — không thay API / Soft Nav ownership.
 */
export const useCartUiStore = create((set, get) => ({
  isCartOpen: false,
  isAdding: false,
  cartItems: [],
  cartSubtotal: 0,
  cartLineCount: 0,
  cartTotalQuantity: 0,
  isCartLoading: false,
  /** Meta ảnh / biến thể theo skuId — merge khi thêm từ PDP */
  itemMetaBySku: {},
  successModal: null,
  optimisticCount: null,

  openCart: () => set({ isCartOpen: true }),
  closeCart: () => set({ isCartOpen: false }),
  toggleCart: () => set((state) => ({ isCartOpen: !state.isCartOpen })),

  setIsAdding: (isAdding) => set({ isAdding }),

  setCartLoading: (isCartLoading) => set({ isCartLoading }),

  /**
   * @param {{
   *   items: CartMiniItem[],
   *   subtotal: number,
   *   lineCount: number,
   *   totalQuantity: number,
   * }} summary
   */
  setCartSummary: ({ items, subtotal, lineCount, totalQuantity }) => set({
    cartItems: items,
    cartSubtotal: subtotal,
    cartLineCount: lineCount,
    cartTotalQuantity: totalQuantity,
    optimisticCount: totalQuantity,
  }),

  /**
   * @param {string} skuId
   * @param {CartItemMeta} meta
   */
  setItemMeta: (skuId, meta) => set((state) => ({
    itemMetaBySku: {
      ...state.itemMetaBySku,
      [skuId]: { ...state.itemMetaBySku[skuId], ...meta },
    },
  })),

  getItemMetaBySku: () => get().itemMetaBySku,

  /** @param {AddToCartSuccessPayload | null} payload */
  showAddSuccess: (payload) => set({
    successModal: payload
      ? { ...payload, shownAt: Date.now() }
      : null,
  }),
  hideAddSuccess: () => set({ successModal: null }),

  setOptimisticCount: (count) => set({ optimisticCount: count }),
  clearOptimisticCount: () => set({ optimisticCount: null }),
}));
