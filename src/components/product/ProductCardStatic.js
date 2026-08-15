import Image from 'next/image';
import Link from 'next/link';
import { resolveProductCardPricing } from '@/lib/products/productPricing';
import { resolveVoucherStripForCard } from '@/lib/vouchers/productVoucher';
import { buildProductDetailHref, PRODUCT_DETAIL_LINK_PREFETCH } from '@/lib/products/productUrls';
import { findOverlayVariationIndex, getSwatchVariationRows, productCardSwatchClass, PRODUCT_CARD_SWATCH_MORE_CLASS, PRODUCT_CARD_SWATCH_ZONE_CLASS, PRODUCT_CARD_SWATCH_ROW_CLASS, PRODUCT_CARD_INFO_OFFSET_CLASS, PRODUCT_CARD_INFO_PADDING_CLASS, PRODUCT_CARD_PRICE_TEXT_CLASS, PRODUCT_CARD_DISCOUNT_PCT_CLASS, PRODUCT_CARD_DISCOUNT_PCT_COMPACT_CLASS, PRODUCT_CARD_TITLE_PRICE_GAP_CLASS } from '@/lib/products/variationDisplay';
import { cn } from '@/lib/utils';
import {
  PRODUCT_CARD_IMAGE_HEIGHT_CLASS,
  PRODUCT_CARD_IMAGE_SIZES,
  PDP_RELATED_SIDEBAR_CARD_WIDTH_CLASS,
  PDP_RELATED_SIDEBAR_IMAGE_CLASS,
  PDP_RELATED_SIDEBAR_IMAGE_SIZES,
} from '@/lib/shared/breakpoints';
import ProductVoucherStrip from '@/components/product/ProductVoucherStrip';
import ProductBadge from '@/components/product/ProductBadge';

function getDefaultSku(product) {
  return product.product_skus?.find((s) => s.is_default) ?? product.product_skus?.[0];
}

function formatPrice(n) {
  return n != null ? `${n.toLocaleString('vi-VN')}đ` : '—';
}


/** Swatch row tĩnh — khớp tier default SKU, tránh flash khi Swiper hydrate */
function SwatchRowStatic({ variation, varIdx, selectedTierIdx }) {
  const options = variation?.options ?? [];
  if (!options.length) return null;

  const MOBILE_LIMIT = 2;
  const extraCount = options.length - MOBILE_LIMIT;
  const selectedOptIdx = selectedTierIdx[varIdx] ?? 0;

  return (
    <div className={PRODUCT_CARD_SWATCH_ROW_CLASS} aria-hidden="true">
      {options.map((option, i) => (
        <span
          key={option}
          className={productCardSwatchClass(selectedOptIdx === i, i >= MOBILE_LIMIT && 'hidden lg:inline-flex')}
        >
          {option}
        </span>
      ))}
      {extraCount > 0 && (
        <span className={cn('lg:hidden', PRODUCT_CARD_SWATCH_MORE_CLASS)}>
          +{extraCount}
        </span>
      )}
    </div>
  );
}

/**
 * ProductCardStatic — Server Component.
 * Cấu trúc khớp ProductCard (ảnh → swatch → tên → giá) để không nhảy layout khi Swiper thay thế.
 *
 * @param {{
 *   product: import('@/lib/api/product').Product,
 *   priority?: boolean,
 *   variant?: 'default' | 'pdpSidebar',
 * }} props
 */
export default function ProductCardStatic({ product, priority = false, variant = 'default' }) {
  const {
    _id,
    product_slug,
    product_name,
    product_thumb,
    product_badge,
    product_voucher: rawProductVoucher,
    active_voucher,
    product_price_min,
    product_price_max,
    product_variations = [],
    has_discount,
    product_discount_percentage,
  } = product;

  const defaultSku = getDefaultSku(product);
  const product_voucher = resolveVoucherStripForCard(rawProductVoucher, active_voucher);
  const image = defaultSku?.sku_images?.[0] ?? product_thumb;
  const { displayPrice, displaySale, discountPct } = resolveProductCardPricing(defaultSku, {
    product_price_min,
    has_discount,
    product_discount_percentage,
  });
  const hasSale = displaySale != null;
  const href = buildProductDetailHref(product);
  const overlayVarIdx = findOverlayVariationIndex(product_variations);
  const swatchRows = getSwatchVariationRows(product_variations, overlayVarIdx);
  const tier = defaultSku?.sku_tier_idx ?? [];
  const selectedTierIdx = product_variations.map((_, i) => tier[i] ?? 0);

  const isPdpSidebar = variant === 'pdpSidebar';
  const imageHeightClass = isPdpSidebar
    ? PDP_RELATED_SIDEBAR_IMAGE_CLASS
    : PRODUCT_CARD_IMAGE_HEIGHT_CLASS;
  const imageSizes = isPdpSidebar
    ? PDP_RELATED_SIDEBAR_IMAGE_SIZES
    : PRODUCT_CARD_IMAGE_SIZES;

  return (
    <article className={cn(
      'flex flex-col w-full min-w-0 bg-white rounded-xl overflow-visible',
      isPdpSidebar && PDP_RELATED_SIDEBAR_CARD_WIDTH_CLASS,
    )}>
      <div className={cn(
        'relative overflow-hidden rounded-xl w-full flex-shrink-0',
        imageHeightClass,
      )}>
        <Link href={href} prefetch={PRODUCT_DETAIL_LINK_PREFETCH} aria-label={product_name} className="relative block w-full h-full">
          <Image
            src={image}
            alt={product_name}
            fill
            priority={priority}
            fetchPriority={priority ? 'high' : undefined}
            quality={85}
            sizes={imageSizes}
            className="object-cover"
          />
        </Link>

        <ProductBadge badge={product_badge} />

        <ProductVoucherStrip
          voucher={product_voucher}
          variant={isPdpSidebar ? 'sidebar' : 'card'}
          aria-hidden="true"
        />
      </div>

      {!isPdpSidebar && (
      <div className={PRODUCT_CARD_SWATCH_ZONE_CLASS}>
        {swatchRows.map(({ variation, varIdx }) => (
          <SwatchRowStatic
            key={varIdx}
            variation={variation}
            varIdx={varIdx}
            selectedTierIdx={selectedTierIdx}
          />
        ))}
      </div>
      )}

      <Link
        href={href}
        prefetch={PRODUCT_DETAIL_LINK_PREFETCH}
        className={cn(
          'flex flex-col items-start text-left w-full',
          isPdpSidebar ? 'px-0 pt-1.5' : PRODUCT_CARD_INFO_PADDING_CLASS,
          !isPdpSidebar && PRODUCT_CARD_INFO_OFFSET_CLASS,
        )}
      >
        <div className={cn('flex flex-col', isPdpSidebar ? 'gap-1' : PRODUCT_CARD_TITLE_PRICE_GAP_CLASS)}>
          <p className={cn(
            'font-semibold text-brand-dark leading-snug line-clamp-2',
            isPdpSidebar ? 'text-[11px] leading-tight' : 'text-xs lg:text-base leading-none',
          )}>
            {product_name}
          </p>
          {hasSale ? (
            <div className="flex items-center gap-1 flex-wrap">
              <span className={isPdpSidebar ? 'text-[11px] font-bold text-brand-dark leading-none' : PRODUCT_CARD_PRICE_TEXT_CLASS}>
                {formatPrice(displaySale)}
              </span>
              {discountPct > 0 && (
                <span className={isPdpSidebar
                  ? PRODUCT_CARD_DISCOUNT_PCT_COMPACT_CLASS
                  : PRODUCT_CARD_DISCOUNT_PCT_CLASS}>
                  -{discountPct}%
                </span>
              )}
              {!isPdpSidebar && (
              <span className="text-xs lg:text-sm text-gray-400 line-through leading-none font-medium">
                {formatPrice(displayPrice)}
              </span>
              )}
            </div>
          ) : (
            <p className={isPdpSidebar ? 'text-[11px] font-bold text-brand-dark leading-none' : PRODUCT_CARD_PRICE_TEXT_CLASS}>
              {formatPrice(displayPrice)}
            </p>
          )}
        </div>
        {!defaultSku && product_price_min !== product_price_max && (
          <p className="text-[10px] lg:text-xs text-gray-400 mt-1">
            {product_price_min?.toLocaleString('vi-VN')}đ –{' '}
            {product_price_max?.toLocaleString('vi-VN')}đ
          </p>
        )}
      </Link>
    </article>
  );
}
