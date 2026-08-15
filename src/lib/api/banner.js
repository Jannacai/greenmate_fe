/**
 * Banner API — hero storefront + strip danh mục.
 * tipjs:
 *   GET /banner/public?placement=<placement>
 *   GET /banner/public/category-strips?product_type=&level=
 */

import { cacheLife, cacheTag } from 'next/cache';
import { apiGetPublic } from '@/lib/api/client';
import { getCategoryMetaForProduct } from '@/lib/categories/productCategoryMeta';
import { normalizeListResponse } from '@/lib/shared/response';
import { sanitizeBannerHref } from '@/lib/shared/sanitizeHref';

/**
 * @typedef {Object} BannerSlide
 * @property {string} id
 * @property {string} desktopImg
 * @property {string} mobileImg
 * @property {string} [href]
 * @property {string} alt
 */

/**
 * @typedef {Object} CategoryStripBanner
 * @property {string} id
 * @property {string} title
 * @property {{ desktopImg: string, mobileImg: string }} image
 * @property {string} link
 * @property {1 | 2} categoryLevel
 * @property {string} categorySlug
 * @property {'dryseed' | 'milkseed' | 'combo'} productType
 */

/**
 * Map raw banner từ tipjs → BannerSlide cho HeroSection.
 * tipjs trả: { _id, title, image_desktop, image_mobile, link, sort_order }
 * @param {any} raw
 * @returns {BannerSlide | null}
 */
function mapBannerSlide(raw) {
  if (!raw) return null;
  const id = String(raw._id ?? raw.id ?? '');
  const desktop = raw.image_desktop ?? '';
  const mobile = raw.image_mobile ?? desktop;
  if (!desktop) return null;

  return {
    id,
    desktopImg: desktop,
    mobileImg: mobile,
    href: sanitizeBannerHref(raw.link),
    alt: raw.title || 'Banner GreenMate',
  };
}

/**
 * @param {any} raw
 * @returns {CategoryStripBanner | null}
 */
function mapCategoryStripBanner(raw) {
  if (!raw) return null;
  const desktop = raw.image_desktop ?? '';
  const mobile = raw.image_mobile ?? desktop;
  if (!desktop) return null;

  const category = raw.category ?? {};
  const productType = category.product_type ?? raw.banner_category_product_type ?? 'dryseed';
  const categoryLevel = Number(category.level ?? raw.banner_category_level ?? 2);
  const categorySlug = category.slug ?? raw.banner_category_slug ?? '';
  const title = raw.title || category.name || 'Danh mục';

  let link = sanitizeBannerHref(raw.link);
  if (!link) {
    if (categoryLevel === 2 && categorySlug) {
      link = `/danh-muc/${categorySlug}`;
    } else {
      link = getCategoryMetaForProduct(productType).href;
    }
  }

  return {
    id: String(raw._id ?? raw.id ?? ''),
    title,
    image: { desktopImg: desktop, mobileImg: mobile },
    link,
    categoryLevel: /** @type {1 | 2} */ (categoryLevel === 1 ? 1 : 2),
    categorySlug,
    productType,
  };
}

/**
 * Banner strip danh mục — CategoryHeroBanner.
 * @param {{ productType: 'dryseed' | 'milkseed' | 'combo', level: 1 | 2 }} params
 * @returns {Promise<CategoryStripBanner[]>}
 */
export async function getCategoryStripBanners({ productType, level }) {
  'use cache';
  cacheLife('hours');
  cacheTag('banners');
  cacheTag(`banners:strips:${productType}:l${level}`);

  try {
    const qs = new URLSearchParams({
      product_type: productType,
      level: String(level),
    });
    const raw = await apiGetPublic(`/banner/public/category-strips?${qs}`, {
      revalidate: 3600,
      tags: ['banners', `banners:strips:${productType}:l${level}`],
    });
    const { items } = normalizeListResponse(raw);
    return items.map(mapCategoryStripBanner).filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * Lấy danh sách slide banner active theo placement.
 * Trả [] nếu API lỗi hoặc chưa có data — HeroSection tự xử lý null.
 * @param {'home_hero' | 'hat_hero' | 'sua_hero'} placement
 * @returns {Promise<BannerSlide[]>}
 */
export async function getActiveBanners(placement = 'home_hero') {
  'use cache';
  cacheLife('hours');
  cacheTag('banners');
  cacheTag(`banners:${placement}`);

  try {
    const raw = await apiGetPublic(
      `/banner/public?placement=${encodeURIComponent(placement)}`,
      { revalidate: 3600, tags: ['banners', `banners:${placement}`] },
    );
    const { items } = normalizeListResponse(raw);
    return items.map(mapBannerSlide).filter(Boolean);
  } catch {
    return [];
  }
}
