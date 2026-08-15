'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';
import { ACCOUNT_NAV_ITEMS } from '@/lib/shared/accountNav';
import {
  ACCOUNT_MOBILE_HUB_MENU_ARROW_CLASS,
  ACCOUNT_MOBILE_HUB_MENU_ICON_CLASS,
  ACCOUNT_MOBILE_HUB_MENU_ICON_DISABLED_CLASS,
  ACCOUNT_MOBILE_HUB_MENU_LIST_CLASS,
  ACCOUNT_MOBILE_HUB_MENU_ROW_CLASS,
  ACCOUNT_MOBILE_HUB_MENU_ROW_DISABLED_CLASS,
} from '@/lib/shared/breakpoints';
import AccountNavIcon from '@/components/account/AccountNavIcon';
import { useClientLogout } from '@/hooks/useClientLogout';

/**
 * Danh sách menu tài khoản — mobile hub (card + icon lớn).
 *
 * @param {{ onNavigate?: () => void }} props
 */
export default function AccountMobileMenuList({ onNavigate }) {
  const { logout, isPending } = useClientLogout();

  const handleLogout = () => {
    onNavigate?.();
    logout();
  };

  return (
    <nav aria-label="Menu tài khoản" className="bg-white">
      <ul className={cn('m-0 list-none p-0', ACCOUNT_MOBILE_HUB_MENU_LIST_CLASS)}>
        {ACCOUNT_NAV_ITEMS.map((item) => (
          <li key={item.key}>
            {item.soon || !item.href ? (
              <span
                title="Sắp ra mắt"
                className={ACCOUNT_MOBILE_HUB_MENU_ROW_DISABLED_CLASS}
              >
                <span className={ACCOUNT_MOBILE_HUB_MENU_ICON_DISABLED_CLASS}>
                  <AccountNavIcon type={item.icon} size="md" />
                </span>
                <span className="min-w-0 truncate">{item.label}</span>
                <span className={ACCOUNT_MOBILE_HUB_MENU_ARROW_CLASS} aria-hidden="true">→</span>
              </span>
            ) : (
              <Link
                href={item.href}
                onClick={onNavigate}
                className={ACCOUNT_MOBILE_HUB_MENU_ROW_CLASS}
              >
                <span className={ACCOUNT_MOBILE_HUB_MENU_ICON_CLASS}>
                  <AccountNavIcon type={item.icon} size="md" />
                </span>
                <span className="min-w-0 truncate">{item.label}</span>
                <span className={ACCOUNT_MOBILE_HUB_MENU_ARROW_CLASS} aria-hidden="true">→</span>
              </Link>
            )}
          </li>
        ))}

        <li>
          <button
            type="button"
            disabled={isPending}
            onClick={handleLogout}
            className={cn(ACCOUNT_MOBILE_HUB_MENU_ROW_CLASS, 'disabled:opacity-40')}
          >
            <span className={ACCOUNT_MOBILE_HUB_MENU_ICON_CLASS}>
              <AccountNavIcon type="logout" size="md" />
            </span>
            <span className="min-w-0 truncate">{isPending ? 'Đang xử lý…' : 'Đăng xuất'}</span>
            <span className={ACCOUNT_MOBILE_HUB_MENU_ARROW_CLASS} aria-hidden="true">→</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
