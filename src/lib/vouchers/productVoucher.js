/**
 * Chuẩn hóa `product_voucher` cho strip trên ProductCard.
 * Pill chỉ hiện khi có `active_voucher` (voucher đang tính vào giá từ API).
 * Nhãn marketing luôn đi theo voucher đang áp dụng — không hiện mã khác.
 *
 * @param {object | null | undefined} voucher — `product_voucher` từ API (đã sanitize)
 * @param {object | null | undefined} [activeVoucher] — `active_voucher` từ API
 * @returns {object | null}
 */
export function resolveVoucherStripForCard(voucher, activeVoucher) {
  const appliedCode = activeVoucher?.code?.trim();
  if (!appliedCode) return null;

  const storedCode = voucher?.code?.trim();
  if (storedCode && storedCode.toUpperCase() !== appliedCode.toUpperCase()) {
    return {
      code: appliedCode,
      text: activeVoucher.name?.trim() || undefined,
    };
  }

  const text = activeVoucher?.name?.trim()
    || activeVoucher?.description?.trim()
    || voucher?.text?.trim()
    || '';
  if (!text && !appliedCode) return null;

  return {
    code: appliedCode,
    text: text || undefined,
    desc: voucher?.desc?.trim() || undefined,
  };
}

/**
 * Nhãn hiển thị tag vé PDP — ưu tiên mô tả lợi ích (VD "Giảm 10K"), không gộp mã code.
 *
 * @param {{ code?: string, text?: string, desc?: string } | null | undefined} voucher
 * @returns {string[]}
 */
export function resolvePdpVoucherTicketLabels(voucher) {
  if (!voucher) return [];

  const labels = [];
  const text = voucher.text?.trim();
  const desc = voucher.desc?.trim();

  if (text) labels.push(text);
  if (desc && desc !== text) labels.push(desc);

  if (!labels.length && voucher.code?.trim()) {
    labels.push(voucher.code.trim());
  }

  return labels;
}
