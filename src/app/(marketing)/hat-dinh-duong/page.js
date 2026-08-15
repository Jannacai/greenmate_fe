import { Suspense } from 'react';
import MarketingTopSection from '@/components/common/MarketingTopSection';
import CategoryBadgeProductSection from '@/components/category/CategoryBadgeProductSection';
import CategoryBadgeProductSectionSkeleton from '@/components/category/CategoryBadgeProductSectionSkeleton';
import CategoryStripBannersIsland from '@/components/category/CategoryStripBannersIsland';

/* ── SEO metadata ── */
export const metadata = {
  title: 'Hạt Dinh Dưỡng Organic Cao Cấp | GreenMate',
  description:
    'Khám phá bộ sưu tập hạt dinh dưỡng nguyên chất: hạnh nhân, óc chó, hạt điều, macadamia, dẻ cười và hạt mix cao cấp. Giao hàng siêu tốc toàn quốc.',
  keywords: 'hạt dinh dưỡng, hạnh nhân, óc chó, hạt điều, macadamia, organic',
  openGraph: {
    title: 'Hạt Dinh Dưỡng Organic Cao Cấp | GreenMate',
    description: 'Hạt dinh dưỡng nguyên chất, rang tươi mỗi ngày. Chuẩn organic, không chất bảo quản.',
    images: [{ url: '/images/og/hat-dinh-duong.jpg' }],
  },
};

export default function HatDinhDuongPage() {
  return (
    <main className="flex flex-col">
      <h1 className="sr-only">Hạt Dinh Dưỡng Organic Cao Cấp | GreenMate</h1>
      <MarketingTopSection
        heroPlacement="hat_hero"
        categoryProps={{ isPage: true, activeType: 'hat' }}
      />
      <div className="order-4 lg:order-4 w-full">
        <Suspense fallback={<CategoryBadgeProductSectionSkeleton />}>
          <CategoryBadgeProductSection productType="dryseed" viewMoreHref="/hat-dinh-duong" />
        </Suspense>
      </div>
      <div className="order-5 lg:order-5 w-full">
        <Suspense fallback={null}>
          <CategoryStripBannersIsland productType="dryseed" level={2} useFallback={false} />
        </Suspense>
      </div>
    </main>
  );
}
