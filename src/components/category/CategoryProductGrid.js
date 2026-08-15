import ProductCard from '@/components/product/ProductCard';

/**
 * Grid sản phẩm trang danh mục cấp 2.
 *
 * @param {{ products: import('@/lib/api/product').Product[] }} props
 */
export default function CategoryProductGrid({ products = [] }) {
  if (!products.length) {
    return (
      <div className="rounded-xl border border-gray-200 bg-brand-gray px-6 py-16 text-center">
        <p className="text-sm text-gray-600">Chưa có sản phẩm trong danh mục này.</p>
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-5">
      {products.map((product) => (
        <li key={product._id} className="min-w-0">
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
