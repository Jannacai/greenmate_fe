/**
 * Map lỗi Server Action → message an toàn cho UI (§VII-H).
 * Không expose stack / lỗi kỹ thuật backend.
 */

const TECHNICAL_MARKERS = /(\n\s+at\s|Error:|ECONNREFUSED|fetch failed|API error \d{3}:)/i;

export const CHECKOUT_REVIEW_ERROR = 'Không thể thẩm định đơn hàng — vui lòng thử lại';
export const CHECKOUT_PLACE_ERROR = 'Không thể đặt hàng — vui lòng thử lại';
export const CHECKOUT_CART_CHANGED_ERROR =
  'Giỏ hàng đã thay đổi. Vui lòng tải lại trang và kiểm tra sản phẩm trước khi đặt hàng.';
export const CHECKOUT_SHIPPING_ERROR = 'Vui lòng kiểm tra thông tin giao hàng';
export const VOUCHER_APPLY_ERROR = 'Không thể áp dụng mã giảm giá — vui lòng thử lại';

const STOCK_ERROR_PATTERN = /hết hàng|không còn tồn kho|không đủ nguyên liệu|công thức nguyên liệu/i;
const BUSY_ERROR_PATTERN = /đang xử lý nhiều đơn|đợi trong 5 giây|thử lại sau vài giây|đang được xử lý, vui lòng không gửi lại/i;

/**
 * Phân loại lỗi checkout để UI hiển thị đúng ngữ cảnh.
 *
 * @param {string} message
 * @returns {'stock' | 'busy' | 'generic'}
 */
export function classifyCheckoutPlaceError(message) {
  if (!message || typeof message !== 'string') return 'generic';
  if (STOCK_ERROR_PATTERN.test(message)) return 'stock';
  if (BUSY_ERROR_PATTERN.test(message)) return 'busy';
  return 'generic';
}

/**
 * Message tipjs user-facing (auth, voucher) — chỉ khi an toàn.
 *
 * @param {unknown} err
 * @param {string} fallback
 */
export function toSafeUserMessage(err, fallback) {
  const message = typeof err === 'string' ? err : err?.message;
  if (!message || typeof message !== 'string') return fallback;
  const trimmed = message.trim();
  if (!trimmed || trimmed.length > 200) return fallback;
  if (TECHNICAL_MARKERS.test(trimmed)) return fallback;
  return trimmed;
}
