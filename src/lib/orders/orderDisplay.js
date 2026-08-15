/**
 * Hiển thị đơn hàng storefront — đồng bộ enum tipjs.
 */

/** @type {Record<string, { label: string, badgeClass: string }>} */
export const ORDER_STATUS_CONFIG = {
  pending: {
    label: 'Chờ xác nhận',
    badgeClass: 'bg-amber-50 text-amber-700 border border-amber-200',
  },
  confirmed: {
    label: 'Đang chuẩn bị hàng',
    badgeClass: 'bg-blue-50 text-blue-700 border border-blue-200',
  },
  shipped: {
    label: 'Đang giao hàng',
    badgeClass: 'bg-purple-50 text-purple-700 border border-purple-200',
  },
  delivered: {
    label: 'Đã giao',
    badgeClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  },
  cancelled: {
    label: 'Đã hủy',
    badgeClass: 'bg-red-50 text-red-600 border border-red-200',
  },
};

/** Nhãn tab lọc đơn — ngắn, 1 dòng (khác badge chi tiết trên thẻ đơn). */
export const ORDER_STATUS_FILTER_TABS = [
  { key: 'pending', label: 'Chờ xác nhận' },
  { key: 'confirmed', label: 'Chuẩn bị hàng' },
  { key: 'shipped', label: 'Đang giao' },
  { key: 'delivered', label: 'Đã giao' },
  { key: 'cancelled', label: 'Đã hủy' },
];

/** Icon tab lọc — PNG 64×64 đã nén trong `public/images/cart/`. */
export const ORDER_STATUS_FILTER_ICONS = {
  pending: '/images/cart/wait.png',
  confirmed: '/images/cart/package.png',
  shipped: '/images/cart/express.png',
  delivered: '/images/cart/check.png',
  cancelled: '/images/cart/order-deleted.png',
};

/** @type {Record<string, string>} */
export const PAYMENT_METHOD_LABELS = {
  cod: 'Thanh toán khi nhận hàng (COD)',
  momo: 'Ví MoMo',
  vnpay: 'VNPay',
  shoppeepay: 'ShopeePay',
};

/**
 * @param {string | undefined} status
 */
export function getOrderStatusLabel(status) {
  return ORDER_STATUS_CONFIG[status ?? '']?.label ?? 'Đang xử lý';
}

/**
 * @param {any} raw
 */
export function mapOrderForAccount(raw) {
  if (!raw) return null;

  const products = Array.isArray(raw.order_products)
    ? raw.order_products.map((item) => ({
      productId: String(item.productId?._id ?? item.productId ?? ''),
      name: item.product_name ?? 'Sản phẩm',
      thumb: item.product_thumb ?? '',
      slug: item.product_slug ?? '',
      quantity: Number(item.quantity ?? 1),
      price: Number(item.price ?? 0),
    }))
    : [];

  return {
    id: String(raw._id ?? raw.id ?? ''),
    trackingNumber: raw.order_trackingNumber ?? '',
    status: raw.order_status ?? 'pending',
    createdAt: raw.createdAt ?? null,
    itemCount: raw.item_count ?? products.length,
    checkout: {
      totalOrder: Number(raw.order_checkout?.totalOrder ?? 0),
      feeShip: Number(raw.order_checkout?.feeShip ?? 0),
      totalDiscount: Number(raw.order_checkout?.totalDiscount ?? 0),
      totalCheckout: Number(raw.order_checkout?.totalCheckout ?? 0),
    },
    shipping: {
      street: raw.order_shipping?.street ?? '',
      city: raw.order_shipping?.city ?? '',
      country: raw.order_shipping?.country ?? '',
      email: raw.order_shipping?.state ?? '',
    },
    payment: {
      method: raw.order_payment?.method ?? 'cod',
      status: raw.order_payment?.status ?? 'pending',
    },
    products,
  };
}

/**
 * @param {any[]} items
 */
export function mapOrdersForAccount(items) {
  if (!Array.isArray(items)) return [];
  return items.map(mapOrderForAccount).filter(Boolean);
}
