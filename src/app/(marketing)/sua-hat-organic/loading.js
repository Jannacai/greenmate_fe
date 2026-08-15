import { cn } from '@/lib/utils';
import HeroSectionSkeleton from '@/components/common/HeroSectionSkeleton';
import CategoryToggleMenuSkeleton from '@/components/common/CategoryToggleMenuSkeleton';
import PageContainer from '@/components/common/PageContainer';
import { CATEGORY_L1_BADGE_PRODUCT_SLIDER_SECTION_CLASS, CATEGORY_L1_BADGE_SLIDER_SECTION_GAP_CLASS, PRODUCT_CARD_IMAGE_HEIGHT_CLASS, PRODUCT_SLIDER_GAP_CLASS } from '@/lib/shared/breakpoints';

export default function SuaHatOrganicLoading() {
  return (
    <main className="flex flex-col animate-pulse" aria-busy="true" aria-label="Đang tải...">

      <HeroSectionSkeleton placement="sua_hero" />

      <CategoryToggleMenuSkeleton showTabs={false} isPage />

      <div className={CATEGORY_L1_BADGE_PRODUCT_SLIDER_SECTION_CLASS}>
        <PageContainer>
          <div className={cn('flex flex-col', CATEGORY_L1_BADGE_SLIDER_SECTION_GAP_CLASS)}>
            <div className="flex justify-between">
              <div className="h-5 lg:h-7 w-48 rounded bg-gray-200" />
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
