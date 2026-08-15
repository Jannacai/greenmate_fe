/**
 * Fallback banner strip danh mục — khi API chưa có data.
 */

/** @typedef {import('@/lib/api/banner').CategoryStripBanner} CategoryStripBanner */

/** @type {Record<string, CategoryStripBanner>} */
const L1_FALLBACK = {
  dryseed: {
    id: 'fallback-strip-l1-hat',
    title: 'Hạt Dinh Dưỡng',
    image: {
      desktopImg: '/images/category/herobanner/hat-desktop-1.jpg',
      mobileImg: '/images/category/herobanner/hat-mobile-1.jpg',
    },
    link: '/hat-dinh-duong',
    categoryLevel: 1,
    categorySlug: 'hat-dinh-duong',
    productType: 'dryseed',
  },
  milkseed: {
    id: 'fallback-strip-l1-sua',
    title: 'Sữa Hạt Organic',
    image: {
      desktopImg: '/images/category/herobanner/sua-desktop-1.jpg',
      mobileImg: '/images/category/herobanner/sua-mobile-1.jpg',
    },
    link: '/sua-hat-organic',
    categoryLevel: 1,
    categorySlug: 'sua-hat-organic',
    productType: 'milkseed',
  },
};

/**
 * @param {'dryseed' | 'milkseed' | 'combo'} productType
 * @param {1 | 2} level
 * @returns {CategoryStripBanner[]}
 */
export function getCategoryStripFallback(productType, level) {
  if (level === 1) {
    const item = L1_FALLBACK[productType];
    return item ? [item] : [];
  }
  return [];
}
