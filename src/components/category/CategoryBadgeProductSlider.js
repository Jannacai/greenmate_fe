'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import ProductSliderClient from '@/components/product/ProductSliderClient';
import ProductSliderStatic from '@/components/product/ProductSliderStatic';
import { cn } from '@/lib/utils';
import {
  CATEGORY_BADGE_TOGGLE_ACTIVE_CLASS,
  CATEGORY_BADGE_TOGGLE_GROUP_CLASS,
  CATEGORY_BADGE_TOGGLE_HOT_WIDTH_CLASS,
  CATEGORY_BADGE_TOGGLE_INACTIVE_CLASS,
  CATEGORY_BADGE_TOGGLE_NEW_WIDTH_CLASS,
  CATEGORY_L1_BADGE_SLIDER_SECTION_GAP_CLASS,
  CATEGORY_L1_BADGE_PRODUCT_SLIDER_SECTION_CLASS,
  PRODUCT_SLIDER_VIEW_MORE_LINK_CLASS,
} from '@/lib/shared/breakpoints';

/** @typedef {'new' | 'hot'} CategoryBadgeTab */

function IconStar({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.27 5.82 22 7 14.14l-5-4.87 7.1-1.01L12 2z" />
    </svg>
  );
}

/**
 * Toggle Sản phẩm mới / Bán chạy — tái dùng ProductSlider + ProductCard (trang chủ).
 *
 * @param {{
 *   newProducts: import('@/lib/api/product').Product[],
 *   hotProducts: import('@/lib/api/product').Product[],
 *   viewMoreHref: string,
 *   defaultTab?: CategoryBadgeTab,
 * }} props
 */
export default function CategoryBadgeProductSlider({
  newProducts = [],
  hotProducts = [],
  viewMoreHref,
  defaultTab = 'new',
}) {
  const initialTab = useMemo(() => {
    if (defaultTab === 'new' && newProducts.length) return 'new';
    if (defaultTab === 'hot' && hotProducts.length) return 'hot';
    if (newProducts.length) return 'new';
    if (hotProducts.length) return 'hot';
    return defaultTab;
  }, [defaultTab, newProducts.length, hotProducts.length]);

  const [activeTab, setActiveTab] = useState(initialTab);

  const activeProducts = activeTab === 'new' ? newProducts : hotProducts;
  const hasNew = newProducts.length > 0;
  const hasHot = hotProducts.length > 0;

  if (!hasNew && !hasHot) return null;

  if (!activeProducts.length) {
    return (
      <p className="text-sm text-gray-500 py-6 text-center bg-white">
        Chưa có sản phẩm trong mục này.
      </p>
    );
  }

  const headerSlot = (
    <div className="flex items-center justify-between gap-3 min-w-0 w-full">
      <div
        className={CATEGORY_BADGE_TOGGLE_GROUP_CLASS}
        role="tablist"
        aria-label="Lọc sản phẩm nổi bật"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'new'}
          disabled={!hasNew}
          onClick={() => hasNew && setActiveTab('new')}
          className={cn(
            activeTab === 'new'
              ? CATEGORY_BADGE_TOGGLE_ACTIVE_CLASS
              : CATEGORY_BADGE_TOGGLE_INACTIVE_CLASS,
            CATEGORY_BADGE_TOGGLE_NEW_WIDTH_CLASS,
            !hasNew && 'opacity-40 cursor-not-allowed',
          )}
        >
          <IconStar />
          Sản phẩm mới
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'hot'}
          disabled={!hasHot}
          onClick={() => hasHot && setActiveTab('hot')}
          className={cn(
            activeTab === 'hot'
              ? CATEGORY_BADGE_TOGGLE_ACTIVE_CLASS
              : CATEGORY_BADGE_TOGGLE_INACTIVE_CLASS,
            CATEGORY_BADGE_TOGGLE_HOT_WIDTH_CLASS,
            !hasHot && 'opacity-40 cursor-not-allowed',
          )}
        >
          Bán chạy nhất
        </button>
      </div>
      <Link href={viewMoreHref} className={PRODUCT_SLIDER_VIEW_MORE_LINK_CLASS}>
        Xem thêm →
      </Link>
    </div>
  );

  return (
    <div className={CATEGORY_L1_BADGE_PRODUCT_SLIDER_SECTION_CLASS}>
      <ProductSliderClient
        key={activeTab}
        link={viewMoreHref}
        products={activeProducts}
        showHeader={false}
        headerSlot={headerSlot}
        ariaLabel="Sản phẩm nổi bật theo danh mục"
        sectionGapClass={CATEGORY_L1_BADGE_SLIDER_SECTION_GAP_CLASS}
      >
        <ProductSliderStatic
          link={viewMoreHref}
          products={activeProducts}
          showHeader={false}
          headerSlot={headerSlot}
          ariaLabel="Sản phẩm nổi bật theo danh mục"
          sectionGapClass={CATEGORY_L1_BADGE_SLIDER_SECTION_GAP_CLASS}
        />
      </ProductSliderClient>
    </div>
  );
}
