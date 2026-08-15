import PageContainer from '@/components/common/PageContainer';
import { PRODUCT_CARD_IMAGE_HEIGHT_CLASS } from '@/lib/shared/breakpoints';

export default function CategoryLoading() {
  return (
    <main className="bg-white min-h-screen">
      <PageContainer className="py-6 lg:py-10 animate-pulse">
        <div className="h-4 w-48 bg-gray-200 rounded mb-4" />
        <div className="h-8 w-64 bg-gray-200 rounded mb-8" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-5">
          {[...Array(8)].map((_, i) => (
            <div key={i} className={`bg-gray-200 rounded-xl ${PRODUCT_CARD_IMAGE_HEIGHT_CLASS}`} />
          ))}
        </div>
      </PageContainer>
    </main>
  );
}
