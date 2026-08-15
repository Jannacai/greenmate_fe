import { cn } from '@/lib/utils';
import {
  PDP_VARIANT_OPTION_BTN_RADIUS_CLASS,
  PDP_VARIANT_OPTION_BTN_SIZE_CLASS,
  PDP_VARIANT_OPTION_BTN_TEXT_CLASS,
  VARIANT_OPTION_SELECTED_CLASS,
  VARIANT_OPTION_SELECTED_RING_CLASS,
  VARIANT_OPTION_UNSELECTED_CLASS,
  VARIANT_OPTION_UNSELECTED_RING_CLASS,
} from '@/lib/shared/breakpoints';

/**
 * Index nhóm overlay trên card — -1 nếu chỉ 1 nhóm.
 * @param {object[]} variations
 * @returns {number}
 */
export function findOverlayVariationIndex(variations = []) {
  if (variations.length <= 1) return -1;
  const idx = variations.findIndex((v) => v.display_mode === 'overlay');
  return idx >= 0 ? idx : 0;
}

/**
 * @param {object[]} variations
 * @param {number} overlayVarIdx
 * @returns {object[]}
 */
export function getSwatchVariationRows(variations = [], overlayVarIdx) {
  return variations
    .map((variation, varIdx) => ({ variation, varIdx }))
    .filter((row) => row.varIdx !== overlayVarIdx);
}

const VARIANT_PILL_SELECTED_CLASS = [
  VARIANT_OPTION_SELECTED_RING_CLASS,
  VARIANT_OPTION_SELECTED_CLASS,
];

const VARIANT_PILL_UNSELECTED_CLASS = [
  VARIANT_OPTION_UNSELECTED_RING_CLASS,
  VARIANT_OPTION_UNSELECTED_CLASS,
];

/** Text nút biến thể — hover tăng 3px (10→13, 12→15) */
export const PRODUCT_CARD_VARIATION_TEXT_CLASS =
  'text-[10px] lg:text-xs hover:text-[13px] lg:hover:text-[15px]';

const PRODUCT_CARD_SWATCH_BASE_CLASS =
  'inline-flex items-center justify-center flex-shrink-0 box-border ' +
  'h-[22px] lg:h-[28px] px-2 lg:px-3.5 rounded-full border ' +
  'font-semibold select-none whitespace-nowrap transition-all duration-150 ' +
  PRODUCT_CARD_VARIATION_TEXT_CLASS;

/**
 * @param {boolean} isSelected
 * @param {string} [extra]
 */
export function productCardSwatchClass(isSelected, extra = '') {
  return cn(
    PRODUCT_CARD_SWATCH_BASE_CLASS,
    ...(isSelected ? VARIANT_PILL_SELECTED_CLASS : VARIANT_PILL_UNSELECTED_CLASS),
    extra,
  );
}

/**
 * Nút biến thể PDP — cùng màu/viền inset với ProductCard, kích thước lớn hơn.
 *
 * @param {boolean} isSelected
 * @param {string} [extra]
 */
export function pdpVariantOptionClass(isSelected, extra = '') {
  return cn(
    'inline-flex items-center justify-center flex-shrink-0 box-border',
    PDP_VARIANT_OPTION_BTN_SIZE_CLASS,
    PDP_VARIANT_OPTION_BTN_RADIUS_CLASS,
    'border',
    PDP_VARIANT_OPTION_BTN_TEXT_CLASS,
    'select-none whitespace-nowrap transition-all duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent-deep/50',
    isSelected
      ? [VARIANT_OPTION_SELECTED_RING_CLASS, VARIANT_OPTION_SELECTED_CLASS]
      : [VARIANT_OPTION_UNSELECTED_RING_CLASS, VARIANT_OPTION_UNSELECTED_CLASS],
    extra,
  );
}
/** Vùng swatch — cách mép dưới ảnh mobile/iPad 12px · desktop 8px */
export const PRODUCT_CARD_SWATCH_ZONE_CLASS =
  'w-full shrink-0 flex flex-col items-start gap-1.5 justify-center ' +
  'mt-[12px] lg:mt-2 ' +
  'min-h-[22px] lg:min-h-[28px]';

/** Một hàng nút biến thể trong zone */
export const PRODUCT_CARD_SWATCH_ROW_CLASS =
  'scrollbar-none flex w-full items-center justify-start gap-1.5 lg:gap-2 overflow-x-auto ' +
  'min-h-[22px] lg:min-h-[28px]';

/** Khoảng cách zone swatch → tên SP — mobile 5px · desktop 7px */
export const PRODUCT_CARD_INFO_OFFSET_CLASS = 'mt-[5px] lg:mt-[7px] pt-0';
/** Padding dọc khối tên/giá — không padding ngang (căn theo ảnh) */
export const PRODUCT_CARD_INFO_PADDING_CLASS = 'pb-2 lg:pb-3';
/** Gap tên SP → giá — mobile/iPad 4px · desktop 12px */
export const PRODUCT_CARD_TITLE_PRICE_GAP_CLASS = 'gap-[4px] lg:gap-[12px]';

/** Giá bán + nhãn % giảm — mobile 12px · desktop 16px */
export const PRODUCT_CARD_PRICE_TEXT_CLASS =
  'font-[700] text-brand-dark text-[12px] lg:text-base leading-none';

export {
  PRODUCT_CARD_DISCOUNT_PCT_CLASS,
  PRODUCT_CARD_DISCOUNT_PCT_COMPACT_CLASS,
  PDP_PRICE_DISCOUNT_PCT_CLASS,
} from '@/lib/shared/breakpoints';

/** @deprecated Import PDP_PRICE_DISCOUNT_PCT_CLASS từ @/lib/shared/breakpoints */
export { PDP_PRICE_DISCOUNT_PCT_CLASS as PDP_DISCOUNT_PCT_CLASS } from '@/lib/shared/breakpoints';
export const PRODUCT_CARD_SWATCH_MORE_CLASS = cn(
  PRODUCT_CARD_SWATCH_BASE_CLASS,
  VARIANT_OPTION_UNSELECTED_RING_CLASS,
  'border-brand-primary bg-brand-accent-soft text-gray-600',
  'hover:border-brand-accent-deep hover:bg-brand-accent/20',
);