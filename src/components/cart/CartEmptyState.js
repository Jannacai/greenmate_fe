import Link from 'next/link';

export default function CartEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl bg-white px-6 py-16 text-center">
      <svg
        width="64"
        height="64"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        className="text-gray-300"
        aria-hidden="true"
      >
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>
      <h2 className="mt-4 text-lg font-bold text-brand-dark">Giỏ hàng trống</h2>
      <p className="mt-2 max-w-sm text-sm text-gray-600">
        Bạn chưa có sản phẩm nào. Khám phá hạt dinh dưỡng và sữa hạt organic tại GreenMate.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-[44px] items-center rounded-lg bg-brand-primary px-6 text-sm font-semibold text-white hover:opacity-95"
      >
        Tiếp tục mua sắm
      </Link>
    </div>
  );
}
