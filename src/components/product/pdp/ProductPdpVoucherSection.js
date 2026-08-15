import ProductPdpVoucherTicketTag from '@/components/product/pdp/ProductPdpVoucherTicketTag';
import { resolvePdpVoucherTicketLabels } from '@/lib/vouchers/productVoucher';
import {
  PDP_VOUCHER_SECTION_LABEL_CLASS,
  PDP_VOUCHER_SECTION_ROW_CLASS,
} from '@/lib/shared/breakpoints';

/**
 * Khối "Mã giảm giá" PDP — label + tag vé (Coolmate).
 *
 * @param {{
 *   voucher?: { code?: string, text?: string, desc?: string } | null,
 * }} props
 */
export default function ProductPdpVoucherSection({ voucher }) {
  const labels = resolvePdpVoucherTicketLabels(voucher);
  if (!labels.length) return null;

  return (
    <div className={PDP_VOUCHER_SECTION_ROW_CLASS}>
      <span className={PDP_VOUCHER_SECTION_LABEL_CLASS}>Mã giảm giá</span>
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        {labels.map((label) => (
          <ProductPdpVoucherTicketTag key={label}>{label}</ProductPdpVoucherTicketTag>
        ))}
      </div>
    </div>
  );
}
