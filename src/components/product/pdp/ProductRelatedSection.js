import ProductCardStatic from '@/components/product/ProductCardStatic';
import PageContainer from '@/components/common/PageContainer';

/**
 * Gợi ý xem thêm — sidebar desktop (1 card dọc) kiểu Coolmate ảnh 3.
 * @param {{ products: import('@/lib/api/product').Product[] }} props
 */
export default function ProductRelatedSidebar({ products }) {
  if (!products.length) return null;
  const item = products[0];

  return (
    <aside className="hidden lg:block mt-2" aria-label="Gợi ý xem thêm">
      <h2 className="text-xs font-bold text-brand-dark uppercase tracking-wide mb-3">
        Gợi ý xem thêm
      </h2>
      <ProductCardStatic product={item} variant="pdpSidebar" />
    </aside>
  );
}

/**
 * Slider sản phẩm liên quan — full width dưới PDP.
 * @param {{ products: import('@/lib/api/product').Product[], categoryHref: string }} props
 */
export function ProductRelatedSlider({ products, categoryHref }) {
  if (!products.length) return null;

  return (
    <section className="py-8 md:py-12 bg-brand-gray" aria-label="Sản phẩm liên quan">
      <PageContainer>
        <div className="flex items-center justify-between mb-4 md:mb-5">
          <h2 className="text-lg md:text-[28px] font-bold text-brand-dark uppercase leading-tight">
            Gợi ý xem thêm
          </h2>
          <a
            href={categoryHref}
            className="text-xs md:text-sm text-brand-primary underline underline-offset-2 hover:no-underline whitespace-nowrap"
          >
            Xem tất cả
          </a>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-[12px] lg:gap-[15px]">
          {products.slice(0, 4).map((p) => (
            <ProductCardStatic key={p._id} product={p} />
          ))}
        </div>
      </PageContainer>
    </section>
  );
}
