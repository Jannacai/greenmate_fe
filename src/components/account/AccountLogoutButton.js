'use client';

import { cn } from '@/lib/utils';
import { useClientLogout } from '@/hooks/useClientLogout';

/**
 * @param {{ className?: string }} props
 */
export default function AccountLogoutButton({ className }) {
  const { logout, isPending } = useClientLogout();

  return (
    <button
      type="button"
      onClick={logout}
      disabled={isPending}
      className={cn(
        'inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300',
        'px-4 text-sm font-semibold text-gray-600',
        'hover:border-brand-primary hover:text-brand-primary disabled:opacity-40',
        className,
      )}
    >
      {isPending ? 'Đang xử lý…' : 'Đăng xuất'}
    </button>
  );
}
