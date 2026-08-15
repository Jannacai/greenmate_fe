import { cn } from '@/lib/utils';
import {
  PRODUCT_BADGE_DEFAULT_BG_CLASS,
  PRODUCT_BADGE_HOT_BG_CLASS,
  PRODUCT_BADGE_NEW_BG_CLASS,
  PRODUCT_BADGE_SALE_BG_CLASS,
} from '@/lib/shared/breakpoints';

/**
 * Màu nền badge sản phẩm — đồng bộ §VI-A.E.
 * @param {string} [badgeType]
 */
export function getProductBadgeBgClass(badgeType) {
  const map = {
    hot: PRODUCT_BADGE_HOT_BG_CLASS,
    new: PRODUCT_BADGE_NEW_BG_CLASS,
    sale: PRODUCT_BADGE_SALE_BG_CLASS,
  };
  return map[badgeType] ?? PRODUCT_BADGE_DEFAULT_BG_CLASS;
}

/**
 * Badge góc ảnh ProductCard — SSR + client.
 * @param {{ badge?: { badge_type?: string, text?: string } | null }} props
 */
export default function ProductBadge({ badge }) {
  if (!badge?.text) return null;

  return (
    <span
      className={cn(
        'absolute top-2 right-2 z-10 select-none shadow-sm',
        'inline-flex items-center justify-center',
        'w-[64px] h-[19px] rounded-full',
        'text-[10px] font-bold uppercase tracking-wide text-white',
        'truncate px-1 min-w-0',
        getProductBadgeBgClass(badge.badge_type),
      )}
      title={badge.text}
    >
      {badge.text}
    </span>
  );
}
