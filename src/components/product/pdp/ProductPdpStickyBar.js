'use client';

import Image from 'next/image';
import { IconBag, IconMinus, IconPlus, IconStar } from '@/components/product/pdp/PdpIcons';
import {
  PDP_STICKY_BAR_ADD_BTN_CLASS,
  PDP_STICKY_BAR_CLASS,
  PDP_STICKY_BAR_CONTAINER_CLASS,
  PDP_STICKY_BAR_CTA_WRAP_CLASS,
  PDP_STICKY_BAR_DISCOUNT_PCT_CLASS,
  PDP_STICKY_BAR_QTY_BTN_CLASS,
  PDP_STICKY_BAR_QTY_CLASS,
  PDP_STICKY_BAR_QTY_VALUE_CLASS,
  PDP_VARIANT_OPTION_SELECTED_CLASS,
  PDP_VARIANT_OPTION_UNSELECTED_CLASS,
} from '@/lib/shared/breakpoints';
import { isOptionAvailable } from '@/lib/products/productSku';
import { cn } from '@/lib/utils';

/** Cột divider dọc — Coolmate */
const STICKY_COL_CLASS =
  'flex flex-col justify-center shrink-0 pl-5 pr-6 border-r border-gray-200 h-full first:pl-0';

/**
 * @param {string} name
 */
function isSizeVariationName(name) {
  return /kích|size/i.test(name ?? '');
}

/**
 * Thanh sticky PDP — full width, nội dung trải ngang như Coolmate.
 */
export default function ProductPdpStickyBar({
  visible,
  productName,
  thumbSrc,
  rating,
  soldCount,
  displayPrice,
  displaySale,
  discountPct,
  hasSale,
  productVariations,
  productSkus,
  selectedTierIdx,
  onSelectOption,
  quantity,
  onDecreaseQty,
  onIncreaseQty,
  onAddToCart,
  isAdding = false,
  addedFeedback,
  selectedSku,
}) {
  const fmt = (n) => n?.toLocaleString('vi-VN') ?? '—';
  const soldWebLabel = soldCount > 0
    ? `Đã bán (web): ${soldCount.toLocaleString('vi-VN')}`
    : null;
  const ctaLabel = isAdding
    ? 'Đang thêm...'
    : addedFeedback
      ? 'Đã thêm'
      : 'Thêm vào giỏ';
  const ctaDisabled = !selectedSku || isAdding;

  return (
    <div
      className={cn(
        PDP_STICKY_BAR_CLASS,
        visible
          ? 'translate-y-0 opacity-100'
          : '-translate-y-full opacity-0 pointer-events-none',
      )}
      aria-hidden={!visible}
      role="region"
      aria-label="Tóm tắt sản phẩm"
    >
      <div className={PDP_STICKY_BAR_CONTAINER_CLASS}>
        <div className="flex items-center justify-between w-full h-full min-w-0 gap-2 lg:gap-4 overflow-x-auto scrollbar-none">
          {/* Khối trái — SP, đánh giá, biến thể (trải dần) */}
          <div className="flex items-stretch h-full min-w-0 flex-1 overflow-hidden">
            {/* 1 — Ảnh + tên + giá */}
            <div className={cn(STICKY_COL_CLASS, 'flex-row items-center gap-3 min-w-0 max-w-[min(28vw,360px)] shrink')}>
              <div className="relative h-[96px] w-[74px] shrink-0 rounded-lg overflow-hidden bg-brand-light">
                {thumbSrc && (
                  <Image
                    src={thumbSrc}
                    alt=""
                    fill
                    sizes="74px"
                    quality={85}
                    className="object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex flex-col gap-1.5 flex-1">
                <p className="text-sm font-semibold text-brand-dark line-clamp-2 leading-snug">
                  {productName}
                </p>
                <div className="flex flex-col gap-1 leading-none">
                  {hasSale && (
                    <span className="text-xs text-gray-400 line-through font-medium">
                      {fmt(displayPrice)}đ
                    </span>
                  )}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-brand-dark whitespace-nowrap">
                      {fmt(hasSale ? displaySale : displayPrice)}đ
                    </span>
                    {hasSale && discountPct > 0 && (
                      <span className={PDP_STICKY_BAR_DISCOUNT_PCT_CLASS}>
                        {discountPct}%
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 2 — Đánh giá */}
            <div className={cn(STICKY_COL_CLASS, 'min-w-[120px]')}>
              {rating > 0 && (
                <div className="flex items-center gap-1">
                  <div className="flex">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <IconStar
                        key={i}
                        className={cn(
                          'w-3.5 h-3.5',
                          i < Math.round(rating) ? 'text-brand-dark' : 'text-gray-200',
                        )}
                        filled={i < Math.round(rating)}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-gray-500">({Math.round(rating)})</span>
                </div>
              )}
              {soldWebLabel && (
                <span className="text-xs text-gray-500 mt-1.5 leading-tight whitespace-nowrap">
                  {soldWebLabel}
                </span>
              )}
            </div>

            {/* 3+ — Biến thể (mỗi nhóm một cột, giãn theo viewport) */}
            {productVariations.map((variation, varIdx) => {
              if (!variation?.options?.length) return null;
              const selectedOpt = variation.options[selectedTierIdx[varIdx]];
              const showSizeGuide = isSizeVariationName(variation.name);

              return (
                <div
                  key={variation._id ?? varIdx}
                  className={cn(STICKY_COL_CLASS, 'min-w-0 flex-1 max-w-[280px]')}
                >
                  <p className="text-sm font-semibold text-brand-dark mb-2 truncate leading-none">
                    {variation.name}
                    {selectedOpt ? (
                      <span className="font-bold text-brand-dark">: {selectedOpt}</span>
                    ) : null}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {variation.options.map((option, optIdx) => {
                      const isSelected = selectedTierIdx[varIdx] === optIdx;
                      const available = isOptionAvailable(
                        productSkus,
                        selectedTierIdx,
                        varIdx,
                        optIdx,
                      );

                      return (
                        <button
                          key={option}
                          type="button"
                          disabled={!available}
                          onClick={() => onSelectOption(varIdx, optIdx)}
                          className={cn(
                            'min-w-[40px] h-[34px] px-2.5 rounded-lg border text-sm font-semibold transition-colors',
                            isSelected
                              ? PDP_VARIANT_OPTION_SELECTED_CLASS
                              : cn(
                                  PDP_VARIANT_OPTION_UNSELECTED_CLASS,
                                  'bg-brand-gray border-gray-200',
                                ),
                            !available && 'opacity-40 line-through cursor-not-allowed pointer-events-none border-dashed',
                          )}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                  {showSizeGuide && (
                    <a
                      href="#mo-ta-san-pham"
                      className="text-xs text-brand-primary underline underline-offset-2 mt-2 inline-block hover:no-underline"
                    >
                      Hướng dẫn chọn size
                    </a>
                  )}
                </div>
              );
            })}
          </div>

          {/* CTA — 2 nút tách (Coolmate): qty pill trắng + thêm giỏ riêng */}
          <div className={PDP_STICKY_BAR_CTA_WRAP_CLASS}>
            <div className={PDP_STICKY_BAR_QTY_CLASS}>
              <button
                type="button"
                aria-label="Giảm số lượng"
                disabled={quantity <= 1}
                onClick={onDecreaseQty}
                className={PDP_STICKY_BAR_QTY_BTN_CLASS}
              >
                <IconMinus className="w-4 h-4" />
              </button>
              <span className={PDP_STICKY_BAR_QTY_VALUE_CLASS}>{quantity}</span>
              <button
                type="button"
                aria-label="Tăng số lượng"
                disabled={quantity >= 99}
                onClick={onIncreaseQty}
                className={PDP_STICKY_BAR_QTY_BTN_CLASS}
              >
                <IconPlus className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              disabled={ctaDisabled}
              onClick={onAddToCart}
              className={PDP_STICKY_BAR_ADD_BTN_CLASS}
            >
              <IconBag className="w-4 h-4" />
              {ctaLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
