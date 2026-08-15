'use client';

import { cn } from '@/lib/utils';
import { useClientLogout } from '@/hooks/useClientLogout';
import {
  ACCOUNT_NAV_ARROW_CLASS,
  ACCOUNT_NAV_ICON_WRAP_CLASS,
  ACCOUNT_NAV_ITEM_BASE_CLASS,
  ACCOUNT_NAV_ITEM_INACTIVE_CLASS,
} from '@/lib/shared/breakpoints';
import AccountNavIcon, { IconArrowRight } from '@/components/account/AccountNavIcon';

/**
 * Mục đăng xuất cuối sidebar tài khoản.
 */
export default function AccountNavLogoutItem() {
  const { logout, isPending } = useClientLogout();

  return (
    <button
      type="button"
      onClick={logout}
      disabled={isPending}
      className={cn(ACCOUNT_NAV_ITEM_BASE_CLASS, ACCOUNT_NAV_ITEM_INACTIVE_CLASS, 'text-left')}
    >
      <span className={cn(ACCOUNT_NAV_ICON_WRAP_CLASS, 'bg-brand-dark')}>
        <AccountNavIcon type="logout" size="md" />
      </span>
      <span className="min-w-0 truncate">{isPending ? 'Đang xử lý…' : 'Đăng xuất'}</span>
      <IconArrowRight className={ACCOUNT_NAV_ARROW_CLASS} />
    </button>
  );
}
