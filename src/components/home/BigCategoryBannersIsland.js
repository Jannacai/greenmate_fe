import { getBigCategoryBanners } from '@/lib/api/category';
import BigCategoryBanners from '@/components/home/BigCategoryBanners';

/** SSR banner danh mục lớn — data từ category API L1 + fallback local. */
export default async function BigCategoryBannersIsland() {
  const banners = await getBigCategoryBanners();
  if (!banners.length) return null;
  return <BigCategoryBanners banners={banners} />;
}
