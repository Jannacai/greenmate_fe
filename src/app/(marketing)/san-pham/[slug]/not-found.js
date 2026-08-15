import Link from 'next/link';
import PageContainer from '@/components/common/PageContainer';

export default function ProductNotFound() {
  return (
    <main className="bg-white min-h-[60vh] flex items-center">
      <PageContainer className="py-16 text-center">
        <h1 className="text-xl md:text-2xl font-bold text-brand-dark mb-2">
          Không tìm thấy sản phẩm
        </h1>
        <p className="text-sm text-gray-600 mb-6">
          Sản phẩm có thể đã ngừng kinh doanh hoặc đường dẫn không đúng.
        </p>
        <Link
          href="/"
          className="inline-flex min-h-[44px] px-6 rounded-full bg-brand-primary text-white text-sm font-semibold items-center hover:opacity-90 transition-opacity"
        >
          Về trang chủ
        </Link>
      </PageContainer>
    </main>
  );
}
