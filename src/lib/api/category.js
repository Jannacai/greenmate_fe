/**
 * Category API — storefront.
 *
 * Public:
 *   GET /category/public/tree?product_type=
 *   GET /category/public/:slug
 */

import { cacheLife, cacheTag } from 'next/cache';
import { apiGetPublic } from '@/lib/api/client';
import { unwrapDetailResponse } from '@/lib/shared/response';
import { getCategoryMetaForProduct } from '@/lib/categories/productCategoryMeta';
import { getBigCategoryFallbackBanners } from '@/lib/banners/bigCategoryFallback';

const PRODUCT_TYPE_TAB = {
  dryseed: 'hat',
  milkseed: 'sua',
};

const TAB_PRODUCT_TYPE = {
  hat: 'dryseed',
  sua: 'milkseed',
};

const PLACEHOLDER_IMAGE = '/images/placeholder-product.jpg';

/**
 * @param {string} productType
 */
export async function getCategoryTree(productType) {
  'use cache';
  cacheLife('minutes');
  cacheTag('categories');
  cacheTag(`categories:${productType}`);

  try {
    const raw = await apiGetPublic(
      `/category/public/tree?product_type=${encodeURIComponent(productType)}`,
      {
        revalidate: 300,
        tags: ['categories', `categories:${productType}`],
      },
    );
    const payload = unwrapDetailResponse(raw);
    if (process.env.NODE_ENV === 'development') {
      console.info(
        `[getCategoryTree:${productType}]`,
        `${payload?.children?.length ?? 0} danh mục`,
      );
    }
    return payload;
  } catch (err) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(
        `[getCategoryTree:${productType}]`,
        err?.message ?? err,
        '— Kiểm tra tipjs đang chạy và API_KEY trong .env khớp tipjs.',
      );
    }
    return { product_type: productType, level1: null, children: [] };
  }
}

/**
 * Menu tabs cho CategoryToggleMenu — map API → shape UI.
 */
export async function getCategoryMenuTabs() {
  'use cache';
  cacheLife('hours');
  cacheTag('categories');
  cacheTag('category-menu-tabs');

  const [hatTree, suaTree] = await Promise.all([
    getCategoryTree('dryseed'),
    getCategoryTree('milkseed'),
  ]);

  return {
    hat: mapTreeToMenuItems(hatTree),
    sua: mapTreeToMenuItems(suaTree),
  };
}

/**
 * Banner danh mục lớn trang chủ — map category L1 từ API, fallback ảnh local.
 * @returns {Promise<import('@/lib/banners/bigCategoryFallback').BigCategoryBanner[]>}
 */
export async function getBigCategoryBanners() {
  'use cache';
  cacheLife('hours');
  cacheTag('categories');
  cacheTag('banners:big_category');

  const fallbacks = getBigCategoryFallbackBanners();
  const [hatTree, suaTree] = await Promise.all([
    getCategoryTree('dryseed'),
    getCategoryTree('milkseed'),
  ]);

  return [
    mapLevel1ToBigBanner(hatTree, 'dryseed', fallbacks[0]),
    mapLevel1ToBigBanner(suaTree, 'milkseed', fallbacks[1]),
  ].filter(Boolean);
}

/**
 * @param {{ level1?: object | null } | null | undefined} tree
 * @param {'dryseed' | 'milkseed'} productType
 * @param {import('@/lib/banners/bigCategoryFallback').BigCategoryBanner} fallback
 */
function mapLevel1ToBigBanner(tree, productType, fallback) {
  const level1 = tree?.level1;
  const meta = getCategoryMetaForProduct(productType);

  return {
    id: level1?._id ?? fallback.id,
    title: level1?.category_name?.trim() || fallback.title,
    href: meta.href,
    img: level1?.category_image?.trim() || fallback.img,
    imgAlt: `${level1?.category_name?.trim() || fallback.title} GreenMate`,
  };
}

/**
 * @param {{ children?: object[] } | null | undefined} tree
 */
function mapTreeToMenuItems(tree) {
  const children = tree?.children ?? [];
  return children.map((row) => ({
    id: row._id,
    name: row.category_name,
    slug: row.category_slug,
    img: row.category_image || PLACEHOLDER_IMAGE,
  }));
}

/**
 * @param {string} slug
 */
export async function getCategoryBySlug(slug) {
  'use cache';
  cacheLife('minutes');
  cacheTag(`category:${slug}`);

  const raw = await apiGetPublic(`/category/public/${encodeURIComponent(slug)}`, {
    revalidate: 300,
    tags: ['categories', `category:${slug}`],
  });

  return unwrapDetailResponse(raw);
}

export { PRODUCT_TYPE_TAB, TAB_PRODUCT_TYPE, PLACEHOLDER_IMAGE };
