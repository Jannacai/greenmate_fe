import PageContainer from '@/components/common/PageContainer';
import {
  CATEGORY_CARD_IMAGE_CLASS,
  CATEGORY_CARD_SIZE_CLASS,
  CATEGORY_L1_SUBCATEGORY_SECTION_CLASS,
  CATEGORY_TOGGLE_MENU_SECTION_CLASS,
  CATEGORY_TOGGLE_TAB_HEIGHT_CLASS,
} from '@/lib/shared/breakpoints';

/**
 * Skeleton khớp layout CategoryToggleMenu thật:
 * - Tuỳ chọn 2 nút toggle (trang chủ)
 * - 1 hàng ngang scroll, ~4 card hiển thị (không phải grid 8 ô)
 *
 * @param {{ showTabs?: boolean, isPage?: boolean }} props
 */
export default function CategoryToggleMenuSkeleton({ showTabs = true, isPage = false }) {
  return (
    <div className={isPage ? CATEGORY_L1_SUBCATEGORY_SECTION_CLASS : CATEGORY_TOGGLE_MENU_SECTION_CLASS}>
      <PageContainer>
        {showTabs && (
          <div className="flex items-center gap-2 mb-4 lg:mb-6">
            <div className={`${CATEGORY_TOGGLE_TAB_HEIGHT_CLASS} w-[140px] lg:w-[160px] rounded-full bg-gray-200`} />
            <div className={`${CATEGORY_TOGGLE_TAB_HEIGHT_CLASS} w-[140px] lg:w-[160px] rounded-full bg-gray-200`} />
          </div>
        )}
        <ul
          className="flex flex-row flex-nowrap gap-[13px] overflow-hidden list-none m-0 p-0"
          aria-hidden="true"
        >
          {Array.from({ length: 4 }).map((_, i) => (
            <li
              key={i}
              className={`flex-shrink-0 flex flex-col items-center ${CATEGORY_CARD_SIZE_CLASS}`}
            >
              <div className={`rounded-2xl bg-gray-200 ${CATEGORY_CARD_IMAGE_CLASS}`} />
              <div className="mt-3 h-[22px] lg:min-h-[44px] w-16 lg:w-24 rounded bg-gray-200" />
            </li>
          ))}
        </ul>
      </PageContainer>
    </div>
  );
}
