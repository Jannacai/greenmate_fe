import Link from 'next/link';
import { cn } from '@/lib/utils';
import { ACCOUNT_NAV_ITEMS } from '@/lib/shared/accountNav';
import {
  ACCOUNT_NAV_ARROW_CLASS,
  ACCOUNT_NAV_ICON_WRAP_ACTIVE_CLASS,
  ACCOUNT_NAV_ICON_WRAP_CLASS,
  ACCOUNT_NAV_ITEM_ACTIVE_CLASS,
  ACCOUNT_NAV_ITEM_BASE_CLASS,
  ACCOUNT_NAV_ITEM_INACTIVE_CLASS,
  ACCOUNT_NAV_ITEM_SOON_CLASS,
  ACCOUNT_NAV_STACK_CLASS,
  ACCOUNT_SIDEBAR_CLASS,
  ACCOUNT_SIDEBAR_STICKY_CLASS,
} from '@/lib/shared/breakpoints';
import AccountNavIcon, { IconArrowRight } from '@/components/account/AccountNavIcon';
import AccountNavLogoutItem from '@/components/account/AccountNavLogoutItem';

export { ACCOUNT_NAV_ITEMS };

/**
 * Sidebar tài khoản — hộp trắng xếp dọc, active đà đậm (Coolmate-like).
 *
 * @param {{ activeKey: string }} props
 */
export default function AccountNav({ activeKey }) {
  return (
    <aside className={cn(ACCOUNT_SIDEBAR_CLASS, ACCOUNT_SIDEBAR_STICKY_CLASS)}>
      <nav aria-label="Tài khoản" className={ACCOUNT_NAV_STACK_CLASS}>
        {ACCOUNT_NAV_ITEMS.map((item) => {
          const isActive = item.key === activeKey;

          if (item.soon || !item.href) {
            return (
              <span
                key={item.key}
                title="Sắp ra mắt"
                className={cn(ACCOUNT_NAV_ITEM_BASE_CLASS, ACCOUNT_NAV_ITEM_SOON_CLASS)}
              >
                <span className={cn(ACCOUNT_NAV_ICON_WRAP_CLASS, 'bg-gray-300 text-white')}>
                  <AccountNavIcon type={item.icon} size="md" />
                </span>
                <span className="min-w-0 truncate">{item.label}</span>
                <IconArrowRight className={ACCOUNT_NAV_ARROW_CLASS} />
              </span>
            );
          }

          return (
            <Link
              key={item.key}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                ACCOUNT_NAV_ITEM_BASE_CLASS,
                isActive ? ACCOUNT_NAV_ITEM_ACTIVE_CLASS : ACCOUNT_NAV_ITEM_INACTIVE_CLASS,
              )}
            >
              <span
                className={cn(
                  ACCOUNT_NAV_ICON_WRAP_CLASS,
                  isActive ? ACCOUNT_NAV_ICON_WRAP_ACTIVE_CLASS : 'bg-brand-dark',
                )}
              >
                <AccountNavIcon type={item.icon} active={isActive} size="md" />
              </span>
              <span className="min-w-0 truncate">{item.label}</span>
              <IconArrowRight className={ACCOUNT_NAV_ARROW_CLASS} />
            </Link>
          );
        })}

        <AccountNavLogoutItem />
      </nav>
    </aside>
  );
}
