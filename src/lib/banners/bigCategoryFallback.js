/**
 * Banner danh mục lớn home — fallback local khi API category L1 chưa có ảnh.
 */

/** @typedef {{ id: string, title: string, href: string, img: string, imgAlt: string }} BigCategoryBanner */

/** @type {BigCategoryBanner[]} */
export const BIG_CATEGORY_FALLBACK_BANNERS = [
  {
    id: 'hat',
    title: 'Hạt Dinh Dưỡng',
    href: '/hat-dinh-duong',
    img: '/images/category/hat-dinh-duong.jpg',
    imgAlt: 'Bộ sưu tập hạt dinh dưỡng organic cao cấp GreenMate',
  },
  {
    id: 'sua',
    title: 'Sữa Hạt Organic',
    href: '/sua-hat-organic',
    img: '/images/category/sua-hat-organic.jpg',
    imgAlt: 'Sữa hạt organic tươi nguyên chất GreenMate',
  },
];

/** @returns {BigCategoryBanner[]} */
export function getBigCategoryFallbackBanners() {
  return BIG_CATEGORY_FALLBACK_BANNERS;
}
