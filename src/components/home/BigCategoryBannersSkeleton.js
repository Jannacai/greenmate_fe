import PageContainer from '@/components/common/PageContainer';
import { cn } from '@/lib/utils';
import { BIG_CATEGORY_BANNER_ASPECT_CLASS, BIG_CATEGORY_BANNERS_INNER_GAP_CLASS, BIG_CATEGORY_BANNERS_SECTION_CLASS } from '@/lib/shared/breakpoints';

/**
 * Skeleton khớp BigCategoryBanners — mobile stack · desktop grid 2 cột.
 */
export default function BigCategoryBannersSkeleton() {
  return (
    <div className={cn(BIG_CATEGORY_BANNERS_SECTION_CLASS, 'animate-pulse')} aria-hidden="true">
      <PageContainer innerClassName={cn('flex flex-col lg:grid lg:grid-cols-2', BIG_CATEGORY_BANNERS_INNER_GAP_CLASS)}>
        <div className={`w-full rounded-2xl bg-gray-200 ${BIG_CATEGORY_BANNER_ASPECT_CLASS}`} />
        <div className={`w-full rounded-2xl bg-gray-200 ${BIG_CATEGORY_BANNER_ASPECT_CLASS}`} />
      </PageContainer>
    </div>
  );
}
