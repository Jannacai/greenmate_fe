import { cn } from '@/lib/utils';
import HeroSectionSkeleton from '@/components/common/HeroSectionSkeleton';
import BigCategoryBannersSkeleton from '@/components/home/BigCategoryBannersSkeleton';
import PageContainer from '@/components/common/PageContainer';
import {
  CATEGORY_HERO_IMAGE_SPEC,
  CATEGORY_TOGGLE_MENU_SECTION_CLASS,
  MARKETING_PRODUCT_SLIDER_SECTION_WHITE_CLASS,
  PRODUCT_CARD_IMAGE_HEIGHT_CLASS,
  PRODUCT_SLIDER_GAP_CLASS,
  PRODUCT_SLIDER_SECTION_GAP_CLASS,
} from '@/lib/shared/breakpoints';

/** Skeleton loading chỉ cho route trang chủ `/`. */
export default function HomePageLoading() {
  return (
    <main className="flex flex-col animate-pulse" aria-busy="true" aria-label="Đang tải trang chủ">

      <HeroSectionSkeleton placement="home_hero" />

      <div className={CATEGORY_TOGGLE_MENU_SECTION_CLASS} aria-hidden="true">
        <PageContainer>
          <div className="flex gap-2 mb-4 lg:mb-6">
            <div className="h-9 lg:h-12 w-36 lg:w-40" />
            <div className="h-9 lg:h-12 w-36 lg:w-40" />
          </div>
          <div className="h-[204px] lg:h-[364px]" />
        </PageContainer>
      </div>

      <BigCategoryBannersSkeleton />

      <div className={`w-full bg-gray-200 ${CATEGORY_HERO_IMAGE_SPEC.aspectClass}`} />

      <div className={MARKETING_PRODUCT_SLIDER_SECTION_WHITE_CLASS}>
        <PageContainer>
          <div className={cn('flex flex-col', PRODUCT_SLIDER_SECTION_GAP_CLASS)}>
            <div className="flex justify-between">
              <div className="h-5 lg:h-7 w-40 rounded bg-gray-200" />
              <div className="hidden lg:block h-4 w-16 rounded bg-gray-200" />
            </div>
            <div className={cn('grid grid-cols-2 lg:grid-cols-4', PRODUCT_SLIDER_GAP_CLASS)}>
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex flex-col bg-white rounded-xl overflow-hidden">
                  <div className={cn('w-full bg-gray-200 rounded-xl flex-shrink-0', PRODUCT_CARD_IMAGE_HEIGHT_CLASS)} />
                  <div className="flex gap-1.5 py-1 mt-1.5">
                    <div className="h-[22px] lg:h-[28px] w-14 rounded-full bg-gray-200" />
                    <div className="h-[22px] lg:h-[28px] w-14 rounded-full bg-gray-200" />
                  </div>
                  <div className="pt-2 pb-2 flex flex-col gap-1.5">
                    <div className="h-3.5 w-4/5 rounded bg-gray-200" />
                    <div className="h-3.5 w-1/2 rounded bg-gray-200" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </PageContainer>
      </div>

    </main>
  );
}
