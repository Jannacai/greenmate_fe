import PageContainer from '@/components/common/PageContainer';
import CategoryProductGrid from '@/components/category/CategoryProductGrid';
import { searchProducts } from '@/lib/api/product';

export const metadata = {
  title: 'Tìm kiếm | GreenMate',
  description: 'Tìm kiếm hạt dinh dưỡng, sữa hạt organic và combo tiết kiệm tại GreenMate.',
};

/**
 * Trang kết quả tìm kiếm — /tim-kiem?q=
 *
 * @param {{ searchParams: Promise<{ q?: string }> }} props
 */
export default async function SearchPage({ searchParams }) {
  const { q = '' } = await searchParams;
  const query = String(q).trim();
  const products = query ? await searchProducts(query) : [];

  return (
    <main className="bg-white min-h-screen">
      <PageContainer className="py-6 lg:py-10">
        <header className="mb-6 lg:mb-8">
          <h1 className="text-xl lg:text-[28px] font-bold text-brand-dark leading-tight">
            {query ? `Kết quả tìm kiếm: “${query}”` : 'Tìm kiếm sản phẩm'}
          </h1>
          {query ? (
            <p className="mt-2 text-sm lg:text-base text-gray-600">
              {products.length > 0
                ? `Tìm thấy ${products.length} sản phẩm`
                : 'Không tìm thấy sản phẩm phù hợp.'}
            </p>
          ) : (
            <p className="mt-2 text-sm lg:text-base text-gray-600">
              Nhập từ khóa từ ô tìm kiếm trên header để bắt đầu.
            </p>
          )}
        </header>

        {query ? <CategoryProductGrid products={products} /> : null}
      </PageContainer>
    </main>
  );
}
