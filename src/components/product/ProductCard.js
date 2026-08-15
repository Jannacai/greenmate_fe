'use client';

import Image from 'next/image';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { useState, useMemo, useCallback, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { resolveProductCardPricing } from '@/lib/products/productPricing';
import { resolveVoucherStripForCard } from '@/lib/vouchers/productVoucher';
import { buildProductDetailHref, PRODUCT_DETAIL_LINK_PREFETCH } from '@/lib/products/productUrls';
import { findOverlayVariationIndex, getSwatchVariationRows, productCardSwatchClass, PRODUCT_CARD_SWATCH_MORE_CLASS, PRODUCT_CARD_SWATCH_ZONE_CLASS, PRODUCT_CARD_SWATCH_ROW_CLASS, PRODUCT_CARD_INFO_OFFSET_CLASS, PRODUCT_CARD_INFO_PADDING_CLASS, PRODUCT_CARD_PRICE_TEXT_CLASS, PRODUCT_CARD_DISCOUNT_PCT_CLASS, PRODUCT_CARD_TITLE_PRICE_GAP_CLASS, PRODUCT_CARD_VARIATION_TEXT_CLASS } from '@/lib/products/variationDisplay';
import {
  PRODUCT_CARD_IMAGE_HEIGHT_CLASS,
  PRODUCT_CARD_IMAGE_SIZES,
  VARIANT_OPTION_SELECTED_CLASS,
  VARIANT_OPTION_UNSELECTED_CLASS,
} from '@/lib/shared/breakpoints';
import ProductVoucherStrip, { VOUCHER_STRIP_MOBILE_BOTTOM_CLASS } from '@/components/product/ProductVoucherStrip';
import ProductBadge from '@/components/product/ProductBadge';

/* ═══════════════════════════════════════════════════════════════
   ProductCard — Thiết kế giống Coolmate:

   Layout:
     ┌──────────────────────────────┐
     │  [Ảnh sản phẩm]              │  ← hover → đổi sang sku_images[1]
     │  [Voucher strip dưới cùng]   │  ← ẩn khi hover có overlay
     │  [Overlay kích cỡ khi hover] │  ← slide-up từ dưới
     └──────────────────────────────┘
     [Swatch loại hũ/vị]             ← luôn hiển thị, click đổi ảnh + giá
     [Tên sản phẩm]
     [Giá]

   Quy ước variations:
     product_variations[0] = PRIMARY (Kích cỡ / Dung tích) → hover overlay
     product_variations[1] = SECONDARY (Loại hũ / Vị...)   → swatches ngoài ảnh
═══════════════════════════════════════════════════════════════ */

/* ─── Helpers ────────────────────────────────────────────────── */

/** Tìm SKU khớp chính xác toàn bộ tier_idx */
function findSkuByTier(skus, tierIdx) {
  return (
    skus.find(
      (s) =>
        s.sku_tier_idx.length === tierIdx.length &&
        s.sku_tier_idx.every((v, i) => v === tierIdx[i]),
    ) ?? null
  );
}

/**
 * Kiểm tra một option có SKU tồn tại và đang active không.
 * Không check sku_stock vì stock thật theo ingredient (tipjs §IX).
 */
function isOptionAvailable(skus, currentTierIdx, varIdx, optIdx) {
  const testTier = [...currentTierIdx];
  testTier[varIdx] = optIdx;
  const sku = findSkuByTier(skus, testTier);
  return Boolean(sku && sku.is_active !== false);
}

/* ─── Badge → ProductBadge.js ─────────────────────────────────── */

/* ─── Voucher strip → ProductVoucherStrip.js (dùng chung SSR/client) ─── */

/* ─── Price block ────────────────────────────────────────────── */
function PriceBlock({ price, priceSale, discountPct }) {
  const fmt = (n) => n?.toLocaleString('vi-VN') ?? '—';
  const hasSale = priceSale != null && priceSale < price;

  if (hasSale) {
    return (
      <div className="flex items-center gap-1.5 flex-wrap">
        {/* Giá sau giảm */}
        <span className={PRODUCT_CARD_PRICE_TEXT_CLASS}>
          {fmt(priceSale)}đ
        </span>
        {/* % giảm — ngay sau giá chính thức */}
        {discountPct > 0 && (
          <span className={PRODUCT_CARD_DISCOUNT_PCT_CLASS}>
            -{discountPct}%
          </span>
        )}
        {/* Giá gốc gạch ngang — cuối cùng */}
        <span className="text-xs lg:text-sm text-gray-400 line-through leading-none font-medium">
          {fmt(price)}đ
        </span>
      </div>
    );
  }
  /* Giá chưa giảm — 12px mobile / 16px desktop */
  return (
    <p className={PRODUCT_CARD_PRICE_TEXT_CLASS}>
      {fmt(price)}đ
    </p>
  );
}

/**
 * Swatch tự co theo nội dung (auto width) — hiển thị full option text.
 * Không cần rút gọn vì kích thước đủ lớn.
 */

/* ─── Secondary variation swatches (luôn hiển thị bên ngoài ảnh)
   Auto width, h-[34px] — đủ lớn để touch, tương đương overlay buttons.
   Click đổi ảnh + giá. Selected → ring outline.
─────────────────────────────────────────────────────────────── */
function VariationSwatches({ variation, varIdx, skus, selectedTierIdx, onSelectOption }) {
  const [expanded, setExpanded] = useState(false);
  if (!variation?.options?.length) return null;

  const MOBILE_LIMIT = 2;
  const hasMore = variation.options.length > MOBILE_LIMIT;
  const extraCount = variation.options.length - MOBILE_LIMIT;

  return (
    <div className={cn(
      PRODUCT_CARD_SWATCH_ROW_CLASS,
      expanded && 'flex-wrap',
    )}>
      {variation.options.map((option, optIdx) => {
        const isSelected = selectedTierIdx[varIdx] === optIdx;
        const isAvailable = isOptionAvailable(skus, selectedTierIdx, varIdx, optIdx);
        // Ẩn option vượt giới hạn trên mobile khi chưa mở rộng
        const hiddenMobile = !expanded && optIdx >= MOBILE_LIMIT;

        return (
          <button
            key={option}
            type="button"
            disabled={!isAvailable}
            title={option}
            onClick={(e) => { e.preventDefault(); onSelectOption(varIdx, optIdx); }}
            className={productCardSwatchClass(
              isSelected,
              cn(hiddenMobile && 'hidden lg:inline-flex', !isAvailable && 'opacity-35 line-through cursor-not-allowed pointer-events-none'),
            )}
          >
            {option}
          </button>
        );
      })}

      {/* Nút +N — chỉ mobile, khi chưa mở rộng */}
      {hasMore && !expanded && (
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); setExpanded(true); }}
          className={cn('lg:hidden', PRODUCT_CARD_SWATCH_MORE_CLASS)}
        >
          +{extraCount}
        </button>
      )}
    </div>
  );
}

/* ─── Primary variation overlay (khi hover — kích cỡ / dung tích)
   Kích thước cố định: 250×130px — căn giữa, slide-up từ dưới ảnh.
   Nút size: rounded-xl, giống Coolmate (filled/dark khi chọn).
─────────────────────────────────────────────────────────────── */
function SizeOverlay({ visible, variation, varIdx, skus, selectedTierIdx, onSelectOption }) {
  if (!variation?.options?.length) return null;
  return (
    <div
      className={cn(
        // Cách đều 10px cả 3 mép: trái, phải, dưới
        'absolute bottom-[10px] left-[10px] right-[10px] z-20',
        'h-[130px]',
        'bg-white/55 backdrop-blur-md rounded-2xl',
        'px-4 pt-3 pb-4 flex flex-col justify-between',
        'transition-transform duration-300 ease-out',
        visible ? 'translate-y-0' : 'translate-y-[calc(100%+10px)]',
      )}
    >
      {/* Header — responsive text */}
      <p className="text-xs lg:text-sm font-bold text-brand-dark tracking-tight">
        Thêm nhanh vào giỏ hàng +
      </p>

      {/* Size buttons */}
      <div className="flex flex-wrap gap-2">
        {variation.options.map((option, optIdx) => {
          const isSelected = selectedTierIdx[varIdx] === optIdx;
          const isAvailable = isOptionAvailable(skus, selectedTierIdx, varIdx, optIdx);

          return (
            <button
              key={option}
              type="button"
              disabled={!isAvailable}
              onClick={(e) => {
                e.preventDefault();
                onSelectOption(varIdx, optIdx);
              }}
              className={cn(
                'min-w-[58px] h-[38px] px-3',
                'rounded-xl border font-semibold transition-all duration-150',
                PRODUCT_CARD_VARIATION_TEXT_CLASS,
                isSelected
                  ? VARIANT_OPTION_SELECTED_CLASS
                  : cn(
                      VARIANT_OPTION_UNSELECTED_CLASS,
                      'bg-white border-gray-300 text-gray-700',
                    ),
                !isAvailable && [
                  'opacity-40 cursor-not-allowed pointer-events-none',
                  'border-dashed line-through text-gray-400',
                ],
              )}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Quick Add Sheet — bottom sheet mobile ──────────────────── */
function QuickAddSheet({ show, onClose, product, selectedTierIdx, onSelectOption }) {
  const { product_name, product_variations, product_skus } = product;
  const primaryVariation = product_variations?.[0];

  // Khóa scroll body khi sheet mở
  useEffect(() => {
    if (show) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [show]);

  if (!primaryVariation) return null;

  const content = (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          'lg:hidden fixed inset-0 z-[100] bg-black/40 transition-opacity duration-300',
          show ? 'opacity-100' : 'opacity-0 pointer-events-none',
        )}
        onClick={onClose}
      />

      {/* Sheet */}
      <div
        className={cn(
          'lg:hidden fixed bottom-0 left-0 right-0 z-[101]',
          'bg-white rounded-t-2xl px-4 pt-5 pb-8',
          'transition-transform duration-300 ease-out',
          show ? 'translate-y-0' : 'translate-y-full',
        )}
      >
        {/* Nút đóng */}
        <button
          type="button"
          aria-label="Đóng"
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black
            flex items-center justify-center text-white text-sm font-bold"
        >
          ✕
        </button>

        {/* Tiêu đề */}
        <h3 className="text-sm font-semibold text-brand-dark pr-10">
          Thêm nhanh vào giỏ hàng <span className="text-brand-primary">+</span>
        </h3>
        <p className="text-xs text-brand-primary mt-0.5">
          Chọn {primaryVariation.name} của bạn
        </p>

        {/* Options */}
        <div className="flex flex-wrap gap-2 mt-3">
          {primaryVariation.options.map((option, optIdx) => {
            const isSelected = selectedTierIdx[0] === optIdx;
            const isAvailable = isOptionAvailable(product_skus, selectedTierIdx, 0, optIdx);
            return (
              <button
                key={option}
                type="button"
                disabled={!isAvailable}
                onClick={() => onSelectOption(0, optIdx)}
                className={cn(
                  'h-10 px-4 rounded-xl border text-sm hover:text-[17px] font-semibold transition-all duration-150',
                  isSelected
                    ? VARIANT_OPTION_SELECTED_CLASS
                    : cn(
                        VARIANT_OPTION_UNSELECTED_CLASS,
                        'bg-white border-gray-300 text-gray-700',
                      ),
                  !isAvailable && 'opacity-40 line-through cursor-not-allowed pointer-events-none border-dashed',
                )}
              >
                {option}
              </button>
            );
          })}
        </div>

        {/* CTA */}
        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full h-12 rounded-xl bg-brand-primary text-white
            text-sm font-semibold tracking-wide active:opacity-80 transition-opacity"
        >
          Thêm vào giỏ hàng
        </button>
      </div>
    </>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : null;
}

/* ═══════════════════════════════════════════════════════════════
   Component chính
═══════════════════════════════════════════════════════════════ */
export default function ProductCard({ product, priority = false }) {
  const {
    _id,
    product_slug,
    product_name,
    product_price_min,
    product_price_max,
    product_thumb,
    has_discount,
    product_discount_percentage,
    product_badge,
    product_voucher: rawProductVoucher,
    active_voucher,
    product_variations = [],
    product_skus = [],
  } = product;

  /* ── Default SKU & tier index ── */
  const defaultSku = useMemo(
    () => product_skus.find((s) => s.is_default) ?? product_skus[0] ?? null,
    [product_skus],
  );

  const [selectedTierIdx, setSelectedTierIdx] = useState(() => {
    const tier = defaultSku?.sku_tier_idx ?? [];
    // Đảm bảo đủ dimension cho mọi variation — tránh mismatch với sku_tier_idx
    return product_variations.map((_, i) => tier[i] ?? 0);
  });
  const [isHovered, setIsHovered] = useState(false);
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  /* ── SKU theo tier đang chọn ── */
  const selectedSku = useMemo(
    () => findSkuByTier(product_skus, selectedTierIdx),
    [product_skus, selectedTierIdx],
  );

  const product_voucher = useMemo(
    () => resolveVoucherStripForCard(rawProductVoucher, active_voucher),
    [rawProductVoucher, active_voucher],
  );

  /* ── Cập nhật 1 dimension trong tier ── */
  const handleSelectOption = useCallback((varIdx, optIdx) => {
    setSelectedTierIdx((prev) => {
      // Đảm bảo next luôn có đủ phần tử cho mọi variation (đồng bộ admin)
      const next = product_variations.map((_, i) => prev[i] ?? 0);
      next[varIdx] = optIdx;
      return next;
    });
  }, [product_variations]);

  /* ── Ảnh từ SKU đang chọn — fallback sang ảnh SKU khác nếu SKU chỉ có 1 ảnh ── */
  const allProductImages = useMemo(() => {
    const set = new Set();
    if (product_thumb) set.add(product_thumb);
    for (const sku of product_skus) {
      for (const img of sku.sku_images ?? []) {
        if (img) set.add(img);
      }
    }
    return [...set];
  }, [product_thumb, product_skus]);

  const skuImages = useMemo(
    () => (selectedSku?.sku_images ?? []).filter(Boolean),
    [selectedSku],
  );
  const mainImage = skuImages[0] ?? product_thumb;
  const hoverFromSku = skuImages[1] ?? skuImages.find((img, i) => i !== 0) ?? null;
  const hoverFallback = allProductImages.find((img) => img && img !== mainImage) ?? null;
  const hoverImage = (hoverFromSku && hoverFromSku !== mainImage) ? hoverFromSku : hoverFallback;
  const hasHoverImg = Boolean(hoverImage);

  /* ── Phân tách variations theo display_mode ── */
  const overlayVarIdx = useMemo(
    () => findOverlayVariationIndex(product_variations),
    [product_variations],
  );
  const primaryVariation = overlayVarIdx >= 0 ? product_variations[overlayVarIdx] : null;
  const swatchRows = useMemo(
    () => getSwatchVariationRows(product_variations, overlayVarIdx),
    [product_variations, overlayVarIdx],
  );
  const hasSizeOverlay = Boolean(primaryVariation && product_skus.length > 0);
  const hasSwatches = swatchRows.length > 0 && product_skus.length > 0;

  /* ── Giá theo SKU đang chọn ── */
  const { displayPrice, displaySale, discountPct } = useMemo(
    () => resolveProductCardPricing(selectedSku, {
      product_price_min,
      has_discount,
      product_discount_percentage,
    }),
    [selectedSku, product_price_min, has_discount, product_discount_percentage],
  );

  const href = buildProductDetailHref(product);

  return (
    <article className="flex flex-col w-full min-w-0 bg-white rounded-xl overflow-visible">

      {/* ── Khung ảnh ──────────────────────────────────────────── */}
      <div
        className={cn(
          'relative overflow-hidden rounded-xl w-full flex-shrink-0',
          PRODUCT_CARD_IMAGE_HEIGHT_CLASS,
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <Link href={href} prefetch={PRODUCT_DETAIL_LINK_PREFETCH} aria-label={product_name} className="relative block w-full h-full">
          {/* Ảnh chính — đổi theo SKU đang chọn (loại hũ / vị) */}
          <Image
            src={mainImage}
            alt={product_name}
            fill
            priority={priority}
            quality={85}
            sizes={PRODUCT_CARD_IMAGE_SIZES}
            className={cn(
              'object-cover transition-opacity duration-300',
              hasHoverImg && isHovered ? 'opacity-0' : 'opacity-100',
            )}
          />
          {/* Ảnh góc khác — chỉ render khi có và khác ảnh chính */}
          {hasHoverImg && (
            <Image
              src={hoverImage}
              alt={`${product_name} — góc khác`}
              fill
              quality={85}
              sizes={PRODUCT_CARD_IMAGE_SIZES}
              className={cn(
                'object-cover transition-opacity duration-300',
                isHovered ? 'opacity-100' : 'opacity-0',
              )}
            />
          )}
        </Link>

        <ProductBadge badge={product_badge} />

        {/* Voucher strip ẩn khi hover có overlay kích cỡ */}
        <ProductVoucherStrip
          voucher={product_voucher}
          hidden={isHovered && hasSizeOverlay}
        />

        {/* Nút thêm giỏ hàng — chỉ mobile, nổi góc phải phía trên strip */}
        <button
          type="button"
          aria-label="Thêm vào giỏ hàng"
          onClick={(e) => { e.preventDefault(); setShowQuickAdd(true); }}
          style={{ backgroundColor: 'hsl(var(--light) / .3)' }}
          className={cn(
            'lg:hidden absolute right-2 z-20',
            VOUCHER_STRIP_MOBILE_BOTTOM_CLASS,
            'w-8 h-8 rounded-full flex items-center justify-center',
            'text-brand-primary shadow-lg backdrop-blur-sm',
            'active:scale-90 transition-transform',
          )}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
        </button>

        {/* Overlay kích cỡ — chỉ hiện khi hover */}
        {hasSizeOverlay && (
          <SizeOverlay
            visible={isHovered}
            variation={primaryVariation}
            varIdx={overlayVarIdx}
            skus={product_skus}
            selectedTierIdx={selectedTierIdx}
            onSelectOption={handleSelectOption}
          />
        )}
      </div>

      <div className={PRODUCT_CARD_SWATCH_ZONE_CLASS}>
        {hasSwatches && swatchRows.map(({ variation, varIdx }) => (
          <VariationSwatches
            key={varIdx}
            variation={variation}
            varIdx={varIdx}
            skus={product_skus}
            selectedTierIdx={selectedTierIdx}
            onSelectOption={handleSelectOption}
          />
        ))}
      </div>

      {/* ── Thông tin sản phẩm ──────────────────────────────────── */}
      <Link
        href={href}
        prefetch={PRODUCT_DETAIL_LINK_PREFETCH}
        className={cn(
          'flex flex-col items-start text-left w-full',
          PRODUCT_CARD_INFO_PADDING_CLASS,
          PRODUCT_CARD_INFO_OFFSET_CLASS,
        )}
      >
        <div className={cn('flex flex-col', PRODUCT_CARD_TITLE_PRICE_GAP_CLASS)}>
          <p className="font-semibold text-brand-dark text-xs lg:text-base leading-none line-clamp-2">
            {product_name}
          </p>
          <PriceBlock
            price={displayPrice}
            priceSale={displaySale}
            discountPct={discountPct}
          />
        </div>
        {/* Hiện khoảng giá nếu chưa tìm được SKU và có range khác nhau */}
        {!selectedSku && product_price_min !== product_price_max && (
          <p className="text-[10px] lg:text-xs text-gray-400 mt-1">
            {product_price_min?.toLocaleString('vi-VN')}đ –{' '}
            {product_price_max?.toLocaleString('vi-VN')}đ
          </p>
        )}
      </Link>

      {/* Quick Add Sheet — portal đến body, chỉ mobile */}
      <QuickAddSheet
        show={showQuickAdd}
        onClose={() => setShowQuickAdd(false)}
        product={product}
        selectedTierIdx={selectedTierIdx}
        onSelectOption={handleSelectOption}
      />

    </article>
  );
}
