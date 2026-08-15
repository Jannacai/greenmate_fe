import { Suspense } from 'react';
import PageContainer from '@/components/common/PageContainer';
import AccountGreetingCard from '@/components/account/AccountGreetingCard';
import AccountGreetingCardSkeleton from '@/components/account/AccountGreetingCardSkeleton';
import AccountNav from '@/components/account/AccountNav';
import AccountSessionRefresh from '@/components/account/AccountSessionRefresh';
import {
  ACCOUNT_CONTENT_PANEL_CLASS,
  ACCOUNT_LAYOUT_CLASS,
  ACCOUNT_PAGE_STACK_CLASS,
  ACCOUNT_SHELL_CLASS,
} from '@/lib/shared/breakpoints';

/**
 * Khung trang tài khoản — sidebar + panel nội dung (Coolmate-like).
 *
 * @param {{
 *   activeKey: string,
 *   children: React.ReactNode,
 *   panelClassName?: string,
 * }} props
 */
export default function AccountShell({ activeKey, children, panelClassName }) {
  return (
    <main className={ACCOUNT_SHELL_CLASS}>
      <AccountSessionRefresh />
      <PageContainer>
        <div className={ACCOUNT_PAGE_STACK_CLASS}>
          <Suspense fallback={<AccountGreetingCardSkeleton />}>
            <AccountGreetingCard />
          </Suspense>
          <div className={ACCOUNT_LAYOUT_CLASS}>
            <AccountNav activeKey={activeKey} />
            <div className={panelClassName ?? ACCOUNT_CONTENT_PANEL_CLASS}>
              {children}
            </div>
          </div>
        </div>
      </PageContainer>
    </main>
  );
}
