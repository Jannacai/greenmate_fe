import { IconTruck } from '@/components/product/pdp/PdpIcons';
import {
  PDP_PRICE_DISCOUNT_PCT_CLASS,
  PDP_PRICE_ORIGINAL_CLASS,
  PDP_PRICE_SALE_CLASS,
} from '@/lib/shared/breakpoints';

/**
 * Giá PDP SSR — default SKU, khớp markup client để tránh CLS khi hydrate.
 *
 * @param {{
 *   pricing: {
 *     displayPrice: number,
 *     displaySale?: number | null,
 *     discountPct?: number,
 *   },
 * }} props
 */
export default function ProductDetailStaticPrice({ pricing }) {
  const { displayPrice, displaySale, discountPct = 0 } = pricing;
  const hasSale = displaySale != null && displaySale < displayPrice;
  const fmt = (n) => n?.toLocaleString('vi-VN') ?? '—';

  return (
    <div className="flex flex-col gap-1.5">
      {hasSale ? (
        <>
          <span className={PDP_PRICE_ORIGINAL_CLASS}>
            {fmt(displayPrice)}đ
          </span>
          <div className="flex items-center flex-wrap gap-2">
            <span className={PDP_PRICE_SALE_CLASS}>
              {fmt(displaySale)}đ
            </span>
            {discountPct > 0 && (
              <span className={PDP_PRICE_DISCOUNT_PCT_CLASS}>
                -{discountPct}%
              </span>
            )}
          </div>
        </>
      ) : (
        <span className={PDP_PRICE_SALE_CLASS}>
          {fmt(displayPrice)}đ
        </span>
      )}
      <div className="flex items-center gap-1.5 text-xs text-gray-600">
        <IconTruck className="w-4 h-4 text-brand-primary" />
        <span>Freeship đơn từ 299.000đ</span>
      </div>
    </div>
  );
}
