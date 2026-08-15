import { formatVnd } from '@/lib/mappers/cart';

/**
 * @typedef {Object} CartVoucherTicket
 * @property {string} id
 * @property {string} code
 * @property {string} title
 * @property {string} description
 * @property {'percentage' | 'fixed_amount'} type
 * @property {number} value
 * @property {number} minOrderValue
 * @property {'all' | 'specific' | 'specific_sku'} appliesTo
 * @property {number} remainingUses
 * @property {string} summaryLine
 * @property {string | null} endDate
 * @property {string} endDateLabel
 */

/**
 * @param {object} raw
 * @returns {CartVoucherTicket}
 */
export function mapPublicVoucherForCart(raw) {
  const type = raw?.discount_type === 'percentage' ? 'percentage' : 'fixed_amount';
  const value = Number(raw?.discount_value ?? 0);
  const minOrderValue = Number(raw?.discount_min_order_value ?? 0);
  const remainingUses = Number(
    raw?.remaining_uses ?? Math.max(0, (raw?.discount_max_uses ?? 0) - (raw?.discount_uses_count ?? 0)),
  );

  return {
    id: String(raw?._id ?? raw?.discount_code ?? ''),
    code: String(raw?.discount_code ?? '').trim().toUpperCase(),
    title: String(raw?.discount_name ?? raw?.discount_code ?? 'Voucher').trim(),
    description: String(raw?.discount_description ?? '').trim(),
    type,
    value,
    minOrderValue,
    appliesTo: raw?.discount_applies_to ?? 'all',
    remainingUses,
    summaryLine: buildVoucherSummaryLine({ type, value, minOrderValue }),
    endDate: raw?.discount_end_date ?? null,
    endDateLabel: formatVoucherEndDate(raw?.discount_end_date),
  };
}

/**
 * @param {string | Date | null | undefined} value
 * @returns {string}
 */
export function formatVoucherEndDate(value) {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/**
 * @param {CartVoucherTicket} voucher
 * @param {number} subtotal
 */
export function isVoucherEligibleForSubtotal(voucher, subtotal) {
  const min = Number(voucher?.minOrderValue ?? 0);
  return subtotal >= min;
}

/**
 * @param {{ type: string, value: number, minOrderValue: number }} voucher
 */
export function buildVoucherSummaryLine(voucher) {
  const minLabel = voucher.minOrderValue > 0
    ? ` cho đơn từ ${formatVnd(voucher.minOrderValue)}`
    : '';

  if (voucher.type === 'percentage') {
    return `Giảm ${voucher.value}%${minLabel}`;
  }

  return `Giảm ${formatVnd(voucher.value)}${minLabel}`;
}
