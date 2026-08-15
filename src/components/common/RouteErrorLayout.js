'use client';

import Link from 'next/link';
import PageContainer from '@/components/common/PageContainer';

/**
 * Error boundary layout dùng chung — §VI-D UI consistency.
 *
 * @param {{
 *   title: string,
 *   description: string,
 *   reset: () => void,
 *   error?: Error & { digest?: string },
 *   showHomeLink?: boolean,
 * }} props
 */
export default function RouteErrorLayout({
  title,
  description,
  reset,
  error,
  showHomeLink = true,
}) {
  return (
    <main className="bg-white min-h-[60vh] flex items-center">
      <PageContainer className="py-16 text-center">
        <h1 className="text-xl lg:text-2xl font-bold text-brand-dark mb-2">
          {title}
        </h1>
        <p className="text-sm text-gray-600 mb-6 max-w-md mx-auto">
          {description}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="min-h-[44px] px-6 rounded-full border border-gray-300 text-sm font-semibold text-gray-600 hover:border-brand-primary hover:text-brand-primary transition-colors"
          >
            Thử lại
          </button>
          {showHomeLink && (
            <Link
              href="/"
              className="min-h-[44px] px-6 rounded-full bg-brand-primary text-white text-sm font-semibold flex items-center hover:opacity-90 transition-opacity"
            >
              Về trang chủ
            </Link>
          )}
        </div>
        {process.env.NODE_ENV === 'development' && error?.message && (
          <p className="mt-6 text-xs text-gray-400 font-mono">{error.message}</p>
        )}
      </PageContainer>
    </main>
  );
}
