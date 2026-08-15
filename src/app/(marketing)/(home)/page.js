import { Suspense } from 'react';
import MarketingTopSection from '@/components/common/MarketingTopSection';
import BigCategoryBannersIsland from '@/components/home/BigCategoryBannersIsland';
import BigCategoryBannersSkeleton from '@/components/home/BigCategoryBannersSkeleton';
import CategoryStripBannersIsland from '@/components/category/CategoryStripBannersIsland';
import HomeHatProductSlider from '@/components/home/HomeHatProductSlider';
import HomeHatProductSliderSkeleton from '@/components/home/HomeHatProductSliderSkeleton';
import HomeSuaProductSlider from '@/components/home/HomeSuaProductSlider';
import HomeSuaProductSliderSkeleton from '@/components/home/HomeSuaProductSliderSkeleton';

export const metadata = {
  title: 'GreenMate - Hạt Dinh Dưỡng & Sữa Hạt Organic Cao Cấp',
  description: 'Mua sắm hạt dinh dưỡng khô, hạt healthy và sữa hạt tự nhiên chuẩn organic. Giao hàng siêu tốc, đóng gói thân thiện môi trường theo phong cách tối giản.',
  openGraph: {
    title: 'GreenMate - Hạt Dinh Dưỡng & Sữa Hạt Organic Cao Cấp',
    description: 'Hạt dinh dưỡng & sữa hạt organic tươi nguyên chất. Không chất bảo quản, giao hàng siêu tốc toàn quốc.',
    images: [{ url: '/images/og/home.jpg', width: 1200, height: 630 }],
    type: 'website',
  },
};

export default function HomePage() {
  return (
      <main className="flex flex-col">
        <h1 className="sr-only">GreenMate - Hạt Dinh Dưỡng & Sữa Hạt Organic Cao Cấp</h1>
        <MarketingTopSection heroPlacement="home_hero" />
        <div className="order-4 lg:order-4">
          <Suspense fallback={<BigCategoryBannersSkeleton />}>
            <BigCategoryBannersIsland />
          </Suspense>
        </div>
        <div className="order-5 lg:order-5">
          <Suspense fallback={null}>
            <CategoryStripBannersIsland productType="dryseed" level={1} />
          </Suspense>
        </div>
        <div className="order-6 lg:order-6">
          <Suspense fallback={<HomeHatProductSliderSkeleton />}>
            <HomeHatProductSlider />
          </Suspense>
        </div>
        <div className="order-7 lg:order-7">
          <Suspense fallback={null}>
            <CategoryStripBannersIsland productType="milkseed" level={1} />
          </Suspense>
        </div>
        <div className="order-8 lg:order-8">
          <Suspense fallback={<HomeSuaProductSliderSkeleton />}>
            <HomeSuaProductSlider />
          </Suspense>
        </div>
      </main>
  );
}
