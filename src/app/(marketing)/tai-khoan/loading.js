import PageContainer from '@/components/common/PageContainer';
import AccountGreetingCardSkeleton from '@/components/account/AccountGreetingCardSkeleton';
import { cn } from '@/lib/utils';
import {
  ACCOUNT_CONTENT_PANEL_CLASS,
  ACCOUNT_LAYOUT_CLASS,
  ACCOUNT_PAGE_STACK_CLASS,
  ACCOUNT_SHELL_CLASS,
  ACCOUNT_SIDEBAR_CLASS,
  ACCOUNT_SIDEBAR_STICKY_CLASS,
} from '@/lib/shared/breakpoints';

export default function AccountLoading() {
  return (
    <main className={ACCOUNT_SHELL_CLASS}>
      <PageContainer>
        <div className={`${ACCOUNT_PAGE_STACK_CLASS} animate-pulse`}>
          <AccountGreetingCardSkeleton />
          <div className={ACCOUNT_LAYOUT_CLASS}>
            <aside className={cn(ACCOUNT_SIDEBAR_CLASS, ACCOUNT_SIDEBAR_STICKY_CLASS)}>
              <div className="flex flex-col gap-2">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-[50px] rounded-xl bg-gray-200" />
                ))}
              </div>
            </aside>
            <div className={ACCOUNT_CONTENT_PANEL_CLASS}>
              <div className="h-8 w-56 rounded-lg bg-gray-200" />
              <div className="mt-8 space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-12 rounded bg-gray-100" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </PageContainer>
    </main>
  );
}
