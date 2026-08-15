import CategoryHeroBanner from '@/components/category/CategoryHeroBanner';
import { getCategoryStripBanners } from '@/lib/api/banner';
import { getCategoryStripFallback } from '@/lib/banners/categoryStripFallback';

/**
 * Server island — danh sách CategoryHeroBanner từ API (L1 home · L2 trang danh mục lớn).
 *
 * @param {{
 *   productType: 'dryseed' | 'milkseed' | 'combo',
 *   level: 1 | 2,
 *   useFallback?: boolean,
 *   priorityFirst?: boolean,
 * }} props
 */
export default async function CategoryStripBannersIsland({
  productType,
  level,
  useFallback = true,
  priorityFirst = false,
}) {
  const fromApi = await getCategoryStripBanners({ productType, level });
  const items = fromApi.length
    ? fromApi
    : (useFallback ? getCategoryStripFallback(productType, level) : []);

  if (!items.length) return null;

  return (
    <>
      {items.map((banner, index) => (
        <CategoryHeroBanner
          key={banner.id}
          image={banner.image}
          title={banner.title}
          link={banner.link}
          priority={priorityFirst && index === 0}
        />
      ))}
    </>
  );
}
