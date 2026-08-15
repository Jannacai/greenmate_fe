import PageContainer from '@/components/common/PageContainer';
import {
  MARKETING_PRODUCT_SLIDER_SECTION_WHITE_CLASS,
  PRODUCT_CARD_IMAGE_HEIGHT_CLASS,
  PRODUCT_SLIDER_COL_CLASS,
  PRODUCT_SLIDER_GAP_CLASS,
  PRODUCT_SLIDER_IPAD_COL_CLASS,
  PRODUCT_SLIDER_IPAD_ONLY_CLASS,
  PRODUCT_SLIDER_PHONE_ONLY_CLASS,
  PRODUCT_SLIDER_SECTION_GAP_CLASS,
} from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';

/** Skeleton khớp ProductSliderStatic — phone grid · iPad carousel · desktop hàng ngang */
export default function HomeHatProductSliderSkeleton() {
  return (
    <div className={cn(MARKETING_PRODUCT_SLIDER_SECTION_WHITE_CLASS, 'animate-pulse')} aria-busy="true">
      <PageContainer>
        <div className={cn('flex flex-col', PRODUCT_SLIDER_SECTION_GAP_CLASS)}>
          <div className="flex items-center justify-between">
            <div className="h-[18px] lg:h-[28px] w-36 lg:w-48 rounded bg-gray-200" />
            <div className="hidden lg:block h-4 w-16 rounded bg-gray-200" />
          </div>

          {/* Phone */}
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
            <div className="mt-5 flex justify-center">
              <div className="h-[37px] w-[131px] rounded-full bg-gray-200" />
            </div>
          </div>

          {/* iPad */}
          <ul className={cn(
            PRODUCT_SLIDER_IPAD_ONLY_CLASS,
            'flex flex-row flex-nowrap overflow-hidden list-none m-0 p-0',
            PRODUCT_SLIDER_GAP_CLASS,
          )}>
            {Array.from({ length: 4 }).map((_, i) => (
              <li key={i} className={cn(PRODUCT_SLIDER_IPAD_COL_CLASS, 'flex flex-col gap-2')}>
                <div className={`w-full rounded-xl bg-gray-200 ${PRODUCT_CARD_IMAGE_HEIGHT_CLASS}`} />
                <div className="h-3.5 w-3/4 rounded bg-gray-200" />
                <div className="h-4 w-2/5 rounded bg-gray-200" />
              </li>
            ))}
          </ul>

          {/* Desktop */}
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
