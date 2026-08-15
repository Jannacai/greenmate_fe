'use client';

import { useEffect } from 'react';
import { pushRecentlyViewed } from '@/lib/search/recentlyViewed';

/**
 * Ghi nhận SP đã xem — mount trên PDP để feed modal tìm kiếm.
 *
 * @param {{
 *   product: {
 *     _id: string,
 *     product_slug?: string,
 *     product_name?: string,
 *     product_thumb?: string,
 *     product_category_slug?: string,
 *   },
 * }} props
 */
export default function RecentlyViewedTracker({ product }) {
  useEffect(() => {
    if (!product?._id) return;
    pushRecentlyViewed({
      _id: product._id,
      product_slug: product.product_slug ?? '',
      product_name: product.product_name ?? '',
      product_thumb: product.product_thumb ?? '',
      product_category_slug: product.product_category_slug ?? '',
      viewedAt: Date.now(),
    });
  }, [
    product?._id,
    product?.product_slug,
    product?.product_name,
    product?.product_thumb,
    product?.product_category_slug,
  ]);

  return null;
}
