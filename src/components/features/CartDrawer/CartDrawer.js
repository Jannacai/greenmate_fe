'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useCartUiStore } from '@/stores/useCartUiStore';

/**
 * Drawer giỏ hàng — UI skeleton, nối API qua Server Action sau.
 * Mở từ nút giỏ header; state ephemeral qua Zustand.
 */
export default function CartDrawer() {
  const isOpen = useCartUiStore((s) => s.isDrawerOpen);
  const closeDrawer = useCartUiStore((s) => s.closeDrawer);
  const optimisticCount = useCartUiStore((s) => s.optimisticCount);

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-[60] bg-brand-dark/40 transition-opacity duration-200',
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none',
        )}
        aria-hidden={!isOpen}
        onClick={closeDrawer}
      />

      <aside
        id="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Giỏ hàng"
        className={cn(
          'fixed top-0 right-0 z-[70] flex h-full w-full max-w-md flex-col bg-white shadow-xl',
          'transition-transform duration-300 ease-out',
          isOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none',
        )}
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-4 lg:px-5">
          <h2 className="text-base lg:text-lg font-bold text-brand-dark">
            Giỏ hàng
            {optimisticCount != null ? (
              <span className="ml-2 text-sm font-medium text-gray-500">
                ({optimisticCount})
              </span>
            ) : null}
          </h2>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Đóng giỏ hàng"
            className="min-h-[44px] min-w-[44px] rounded-lg border border-gray-300 text-sm text-gray-600 hover:border-brand-primary hover:text-brand-primary"
          >
            Đóng
          </button>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
          <p className="text-sm lg:text-base text-gray-600">
            Giỏ hàng của bạn đang trống.
          </p>
          <p className="text-xs lg:text-sm text-gray-400">
            Thêm sản phẩm để bắt đầu mua sắm.
          </p>
          <Link
            href="/hat-dinh-duong"
            onClick={closeDrawer}
            className="mt-2 inline-flex min-h-[44px] items-center rounded-lg bg-brand-primary px-4 text-sm font-semibold text-white hover:opacity-90"
          >
            Khám phá sản phẩm
          </Link>
        </div>

        <div className="border-t border-gray-200 p-4 lg:p-5">
          <Link
            href="/cart"
            onClick={closeDrawer}
            className="flex min-h-[44px] w-full items-center justify-center rounded-lg border border-gray-300 text-sm font-semibold text-gray-600 hover:border-brand-primary hover:text-brand-primary"
          >
            Xem giỏ hàng
          </Link>
        </div>
      </aside>
    </>
  );
}
