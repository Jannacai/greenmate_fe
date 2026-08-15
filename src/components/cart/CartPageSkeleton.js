import PageContainer from '@/components/common/PageContainer';
import { CART_ITEM_IMAGE_SKELETON_CLASS, CART_PAGE_CONTAINER_CLASS } from '@/lib/shared/breakpoints';

function CartItemRowSkeleton() {
  return (
    <div className="flex gap-3 border-b border-gray-100 py-4">
      <div className="h-4 w-4 shrink-0 animate-pulse rounded bg-gray-200" />
      <div className={CART_ITEM_IMAGE_SKELETON_CLASS} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200" />
        <div className="h-3.5 w-1/2 animate-pulse rounded bg-gray-200" />
        <div className="h-8 w-[93px] animate-pulse rounded-full bg-gray-200" />
      </div>
    </div>
  );
}

/** Skeleton giỏ hàng — dùng chung loading.js + CartPageView (SSR/hydrate). */
export default function CartPageSkeleton() {
  return (
    <main className="min-h-[50vh] bg-white py-6 lg:bg-brand-gray lg:py-10">
      <PageContainer className={CART_PAGE_CONTAINER_CLASS}>
        <div className="lg:grid lg:grid-cols-2 lg:gap-8">
          <div className="lg:order-2">
            <div className="mb-4 h-7 w-40 animate-pulse rounded bg-gray-200 lg:mb-0 lg:mt-0 lg:h-7 lg:w-44" />
            <div className="rounded-xl border border-gray-100 bg-white lg:mt-5 lg:border lg:border-gray-200">
              <CartItemRowSkeleton />
              <CartItemRowSkeleton />
            </div>
          </div>
          <div className="mt-4 lg:order-1 lg:mt-0">
            <div className="hidden h-7 w-44 animate-pulse rounded bg-gray-200 lg:block" />
            <div className="mt-4 h-[320px] animate-pulse rounded-xl bg-gray-200 lg:mt-5 lg:h-[420px]" />
          </div>
        </div>
        <div className="mt-6 h-[58px] animate-pulse rounded-xl bg-gray-200 lg:h-20" />
      </PageContainer>
    </main>
  );
}
