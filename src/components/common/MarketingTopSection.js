import { Suspense } from 'react';
import HeroSectionBlock from '@/components/common/HeroSectionBlock';
import StoryMenuIsland from '@/components/common/StoryMenuIsland';
import CategoryToggleMenuIsland from '@/components/common/CategoryToggleMenuIsland';
import CategoryToggleMenuSkeleton from '@/components/common/CategoryToggleMenuSkeleton';

/**
 * Khối đầu trang marketing — hero + story + menu danh mục.
 * Dùng chung home / hat / sua để layout desktop giống hệt nhau.
 *
 * @param {{
 *   heroPlacement: 'home_hero' | 'hat_hero' | 'sua_hero',
 *   categoryProps?: { isPage?: boolean, activeType?: 'hat' | 'sua' },
 * }} props
 */
export default function MarketingTopSection({ heroPlacement, categoryProps = {} }) {
  const isPage = Boolean(categoryProps.isPage);

  return (
    <>
      <div className="order-1 lg:order-2">
        <StoryMenuIsland isCategoryL1Page={isPage} />
      </div>
      <div className="order-2 lg:order-1">
        <HeroSectionBlock placement={heroPlacement} />
      </div>
      <div className="order-3 lg:order-3">
        <Suspense
          fallback={(
            <CategoryToggleMenuSkeleton
              showTabs={!isPage}
              isPage={isPage}
            />
          )}
        >
          <CategoryToggleMenuIsland {...categoryProps} />
        </Suspense>
      </div>
    </>
  );
}
