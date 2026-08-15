'use client';

import Link from 'next/link';

export default function AccountAddressesError({ reset }) {
  return (
    <main className="min-h-[50vh] bg-brand-gray px-4 py-12">
      <div className="mx-auto max-w-md rounded-xl bg-white p-6 text-center">
        <h1 className="text-lg font-bold text-brand-dark">Không tải được sổ địa chỉ</h1>
        <p className="mt-2 text-sm text-gray-600">
          Vui lòng thử lại hoặc đăng nhập lại.
        </p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={reset}
            className="min-h-[44px] rounded-lg bg-brand-primary px-4 text-sm font-semibold text-white hover:opacity-90"
          >
            Thử lại
          </button>
          <Link
            href="/tai-khoan"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 px-4 text-sm font-semibold text-gray-600 hover:border-brand-primary hover:text-brand-primary"
          >
            Về tài khoản
          </Link>
        </div>
      </div>
    </main>
  );
}
