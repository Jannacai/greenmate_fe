/**
 * Helper trang giỏ hàng — tính tiền, validate form giao hàng.
 */

import { z } from 'zod';

/** @type {readonly string[]} */
export const VIETNAM_PROVINCES = [
  'Hà Nội',
  'TP. Hồ Chí Minh',
  'Đà Nẵng',
  'Hải Phòng',
  'Cần Thơ',
  'An Giang',
  'Bà Rịa - Vũng Tàu',
  'Bắc Giang',
  'Bắc Kạn',
  'Bạc Liêu',
  'Bắc Ninh',
  'Bến Tre',
  'Bình Định',
  'Bình Dương',
  'Bình Phước',
  'Bình Thuận',
  'Cà Mau',
  'Cao Bằng',
  'Đắk Lắk',
  'Đắk Nông',
  'Điện Biên',
  'Đồng Nai',
  'Đồng Tháp',
  'Gia Lai',
  'Hà Giang',
  'Hà Nam',
  'Hà Tĩnh',
  'Hải Dương',
  'Hậu Giang',
  'Hòa Bình',
  'Hưng Yên',
  'Khánh Hòa',
  'Kiên Giang',
  'Kon Tum',
  'Lai Châu',
  'Lâm Đồng',
  'Lạng Sơn',
  'Lào Cai',
  'Long An',
  'Nam Định',
  'Nghệ An',
  'Ninh Bình',
  'Ninh Thuận',
  'Phú Thọ',
  'Phú Yên',
  'Quảng Bình',
  'Quảng Nam',
  'Quảng Ngãi',
  'Quảng Ninh',
  'Quảng Trị',
  'Sóc Trăng',
  'Sơn La',
  'Tây Ninh',
  'Thái Bình',
  'Thái Nguyên',
  'Thanh Hóa',
  'Thừa Thiên Huế',
  'Tiền Giang',
  'Trà Vinh',
  'Tuyên Quang',
  'Vĩnh Long',
  'Vĩnh Phúc',
  'Yên Bái',
];

export const PAYMENT_METHODS = [
  { id: 'cod', label: 'Thanh toán khi nhận hàng (COD)', description: 'Thanh toán tiền mặt khi nhận hàng' },
];

export const cartShippingSchema = z.object({
  salutation: z.enum(['anh', 'chi']),
  fullName: z.string().min(2, 'Vui lòng nhập họ tên'),
  phone: z.string().regex(/^0\d{9,10}$/, 'Số điện thoại không hợp lệ'),
  email: z.string().email('Email không hợp lệ').min(1, 'Vui lòng nhập email'),
  address: z.string().min(5, 'Vui lòng nhập địa chỉ'),
  province: z.string().min(1, 'Vui lòng chọn tỉnh/thành'),
  note: z.string().max(500).optional(),
  agreePolicy: z.literal(true, { errorMap: () => ({ message: 'Bạn cần đồng ý chính sách' }) }),
});

/**
 * @param {import('@/lib/mappers/cart').CartMiniItem[]} items
 * @param {Set<string>} selectedSkuIds
 */
export function calcSelectedSubtotal(items, selectedSkuIds) {
  return items
    .filter((item) => selectedSkuIds.has(item.skuId))
    .reduce((sum, item) => sum + item.price * item.quantity, 0);
}

/**
 * Tổng giá bán trước voucher auto — dùng khi user chọn mã ở checkout.
 *
 * @param {import('@/lib/mappers/cart').CartMiniItem[]} items
 * @param {Set<string>} selectedSkuIds
 */
export function calcSelectedSellingSubtotal(items, selectedSkuIds) {
  return items
    .filter((item) => selectedSkuIds.has(item.skuId))
    .reduce((sum, item) => sum + (item.sellingPrice ?? item.price) * item.quantity, 0);
}

/**
 * @param {import('@/lib/mappers/cart').CartMiniItem[]} items
 * @param {Set<string>} selectedSkuIds
 */
export function calcSelectedSavings(items, selectedSkuIds) {
  return items
    .filter((item) => selectedSkuIds.has(item.skuId))
    .reduce((sum, item) => {
      if (item.originalPrice != null && item.originalPrice > item.price) {
        return sum + (item.originalPrice - item.price) * item.quantity;
      }
      return sum;
    }, 0);
}

/**
 * @param {import('@/lib/mappers/cart').CartMiniItem[]} items
 */
export function getDefaultSelectedSkuIds(items) {
  return new Set(items.map((item) => item.skuId));
}

/**
 * Giữ thứ tự dòng giỏ khi API trả mảng khác thứ tự (VD sau swap variant: xóa SKU cũ + thêm SKU mới).
 *
 * @param {import('@/lib/mappers/cart').CartMiniItem[]} prevItems
 * @param {import('@/lib/mappers/cart').CartMiniItem[]} nextItems
 * @param {{ replacedSkuId?: string, newSkuId?: string }} [swap]
 */
export function mergeCartItemsPreservingOrder(prevItems, nextItems, swap = {}) {
  const next = nextItems ?? [];
  if (!prevItems?.length) return next;

  const nextBySku = new Map(next.map((item) => [item.skuId, item]));
  const used = new Set();
  /** @type {import('@/lib/mappers/cart').CartMiniItem[]} */
  const merged = [];

  for (const prev of prevItems) {
    const skuKey = swap.replacedSkuId && prev.skuId === swap.replacedSkuId
      ? swap.newSkuId
      : prev.skuId;
    const match = skuKey ? nextBySku.get(skuKey) : null;
    if (match) {
      merged.push(match);
      used.add(match.skuId);
    }
  }

  for (const item of next) {
    if (!used.has(item.skuId)) {
      merged.push(item);
      used.add(item.skuId);
    }
  }

  return merged;
}

/**
 * Dòng SP đã chọn — gửi thẩm định mã voucher đơn hàng.
 * `sellingPrice` = giá bán trước voucher nhập tay (khớp tipjs checkout).
 *
 * @param {import('@/lib/mappers/cart').CartMiniItem[]} items
 * @param {Set<string>} selectedSkuIds
 */
export function buildSelectedItemsForVoucher(items, selectedSkuIds) {
  return items
    .filter((item) => selectedSkuIds.has(item.skuId))
    .map((item) => ({
      productId: item.productId,
      skuId: item.skuId,
      quantity: item.quantity,
      sellingPrice: item.sellingPrice ?? item.price,
      hasAutoVoucher: Boolean(item.hasSystemVoucher),
    }));
}

/**
 * @param {import('@/lib/mappers/cart').CartMiniItem[]} items
 * @param {Set<string>} selectedSkuIds
 */
export function resolveVoucherShopId(items, selectedSkuIds) {
  const selected = items.filter((item) => selectedSkuIds.has(item.skuId));
  return selected.find((item) => item.shopId)?.shopId ?? items[0]?.shopId ?? '';
}

const INPUT_CLASS =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-brand-dark outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/30';

export { INPUT_CLASS };
