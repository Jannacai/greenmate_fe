'use client';

import Link from 'next/link';
import PageContainer from '@/components/common/PageContainer';

export default function MyOrdersError() {
  return (
    <main className="min-h-[60vh] bg-brand-gray py-8 lg:py-12">
      <PageContainer>
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-6 text-center">
          <p className="text-sm font-medium text-red-700">Không tải được đơn hàng</p>
          <p className="mt-2 text-xs text-red-600">Vui lòng thử lại sau.</p>
          <Link
            href="/tai-khoan/don-hang"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-lg bg-brand-primary px-4 text-sm font-semibold text-white"
          >
            Thử lại
          </Link>
        </div>
      </PageContainer>
    </main>
  );
}
