import PageContainer from '@/components/common/PageContainer';
import {
  CATEGORY_L1_BADGE_PRODUCT_SLIDER_SECTION_CLASS,
  CATEGORY_L1_BADGE_SLIDER_SECTION_GAP_CLASS,
  PRODUCT_CARD_IMAGE_HEIGHT_CLASS,
  PRODUCT_SLIDER_COL_CLASS,
  PRODUCT_SLIDER_GAP_CLASS,
  PRODUCT_SLIDER_PHONE_ONLY_CLASS,
} from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';

/** Skeleton khớp CategoryBadgeProductSlider — toggle + grid 2 cột mobile */
export default function CategoryBadgeProductSectionSkeleton() {
  return (
    <div
      className={cn(CATEGORY_L1_BADGE_PRODUCT_SLIDER_SECTION_CLASS, 'animate-pulse')}
      aria-busy="true"
    >
      <PageContainer>
        <div className={cn('flex flex-col', CATEGORY_L1_BADGE_SLIDER_SECTION_GAP_CLASS)}>
          <div className="flex items-center gap-2">
            <div className="h-[34px] w-[120px] rounded-full bg-gray-200" />
            <div className="h-[34px] w-[100px] rounded-full bg-gray-200" />
          </div>
          <div className={PRODUCT_SLIDER_PHONE_ONLY_CLASS}>
            <ul className={cn('grid grid-cols-2 list-none m-0 p-0', PRODUCT_SLIDER_GAP_CLASS)}>
              {Array.from({ length: 4 }).map((_, i) => (
                <li key={i} className="flex flex-col gap-2">
                  <div className={`w-full rounded-xl bg-gray-200 ${PRODUCT_CARD_IMAGE_HEIGHT_CLASS}`} />
                  <div className="h-3.5 w-3/4 rounded bg-gray-200" />
                  <div className="h-4 w-2/5 rounded bg-gray-200" />
                </li>
              ))}
            </ul>
          </div>
          <ul className={cn('hidden lg:flex flex-row flex-nowrap overflow-hidden list-none m-0 p-0', PRODUCT_SLIDER_GAP_CLASS)}>
            {Array.from({ length: 4 }).map((_, i) => (
              <li key={i} className={cn(PRODUCT_SLIDER_COL_CLASS, 'flex flex-col gap-2')}>
                <div className={`w-full rounded-xl bg-gray-200 ${PRODUCT_CARD_IMAGE_HEIGHT_CLASS}`} />
                <div className="h-3.5 w-3/4 rounded bg-gray-200" />
                <div className="h-4 w-2/5 rounded bg-gray-200" />
              </li>
            ))}
          </ul>
        </div>
      </PageContainer>
    </div>
  );
}
