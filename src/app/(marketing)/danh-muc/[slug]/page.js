import { notFound } from 'next/navigation';
import Link from 'next/link';
import PageContainer from '@/components/common/PageContainer';
import CategoryProductGrid from '@/components/category/CategoryProductGrid';
import { getCategoryBySlug } from '@/lib/api/category';
import { getProductsByCategory } from '@/lib/api/product';
import { getCategoryMetaForProduct } from '@/lib/categories/productCategoryMeta';

/**
 * @param {{ params: Promise<{ slug: string }> }} props
 */
export async function generateMetadata({ params }) {
  const { slug } = await params;

  try {
    const { category } = await getCategoryBySlug(slug);
    return {
      title: `${category.category_name} | GreenMate`,
      description: category.category_description
        || `Mua ${category.category_name} chính hãng tại GreenMate.`,
    };
  } catch {
    return { title: 'Danh mục | GreenMate' };
  }
}

/**
 * PLP danh mục cấp 2 — /danh-muc/[slug]
 *
 * @param {{ params: Promise<{ slug: string }> }} props
 */
export default async function CategoryLevel2Page({ params }) {
  const { slug } = await params;

  let categoryPayload;
  try {
    categoryPayload = await getCategoryBySlug(slug);
  } catch {
    notFound();
  }

  const { category, parent } = categoryPayload;

  if (category.category_level !== 2) {
    notFound();
  }

  const l1Meta = getCategoryMetaForProduct(category.category_product_type);

  const products = await getProductsByCategory({
    categorySlug: category.category_slug,
    type: category.category_product_type,
    limit: 48,
  });

  return (
    <main className="bg-white min-h-screen">
      <PageContainer className="py-6 md:py-10">
        <nav aria-label="Breadcrumb" className="text-xs md:text-sm text-gray-500 mb-4 flex flex-wrap items-center gap-1.5">
          <Link href="/" className="hover:text-brand-primary">Trang chủ</Link>
          <span aria-hidden>/</span>
          <Link href={l1Meta.href} className="hover:text-brand-primary whitespace-nowrap">
            {parent?.category_name ?? l1Meta.label}
          </Link>
          <span aria-hidden>/</span>
          <span className="text-brand-dark font-medium truncate">{category.category_name}</span>
        </nav>

        <header className="mb-6 md:mb-8">
          <h1 className="text-xl md:text-[28px] font-bold text-brand-dark leading-tight">
            {category.category_name}
          </h1>
          {category.category_description ? (
            <p className="mt-2 text-sm md:text-base text-gray-600 max-w-2xl">
              {category.category_description}
            </p>
          ) : null}
        </header>

        <CategoryProductGrid products={products} />
      </PageContainer>
    </main>
  );
}
