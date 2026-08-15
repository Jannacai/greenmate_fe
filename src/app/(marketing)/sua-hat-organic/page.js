import { Suspense } from 'react';
import MarketingTopSection from '@/components/common/MarketingTopSection';
import CategoryBadgeProductSection from '@/components/category/CategoryBadgeProductSection';
import CategoryBadgeProductSectionSkeleton from '@/components/category/CategoryBadgeProductSectionSkeleton';
import CategoryStripBannersIsland from '@/components/category/CategoryStripBannersIsland';

/* ── SEO metadata ── */
export const metadata = {
  title: 'Sữa Hạt Organic Tươi Nguyên Chất | GreenMate',
  description:
    'Sữa hạt organic tươi: sữa hạnh nhân, sữa óc chó, sữa macadamia, sữa hạt mix và sữa ngũ cốc. Không đường, không chất bảo quản, giao hàng siêu tốc.',
  keywords: 'sữa hạt organic, sữa hạnh nhân, sữa óc chó, sữa macadamia, sữa thực vật',
  openGraph: {
    title: 'Sữa Hạt Organic Tươi Nguyên Chất | GreenMate',
    description: 'Sữa hạt tươi nguyên chất, ép lạnh tại chỗ. Chuẩn organic, không đường, không bảo quản.',
    images: [{ url: '/images/og/sua-hat-organic.jpg' }],
  },
};

export default function SuaHatOrganicPage() {
  return (
    <main className="flex flex-col">
      <h1 className="sr-only">Sữa Hạt Organic Tươi Nguyên Chất | GreenMate</h1>
      <MarketingTopSection
        heroPlacement="sua_hero"
        categoryProps={{ isPage: true, activeType: 'sua' }}
      />
      <div className="order-4 lg:order-4 w-full">
        <Suspense fallback={<CategoryBadgeProductSectionSkeleton />}>
          <CategoryBadgeProductSection productType="milkseed" viewMoreHref="/sua-hat-organic" />
        </Suspense>
      </div>
      <div className="order-5 lg:order-5 w-full">
        <Suspense fallback={null}>
          <CategoryStripBannersIsland productType="milkseed" level={2} useFallback={false} />
        </Suspense>
      </div>
    </main>
  );
}
