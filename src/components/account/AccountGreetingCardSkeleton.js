import { ACCOUNT_GREETING_CARD_CLASS } from '@/lib/shared/breakpoints';

export default function AccountGreetingCardSkeleton() {
  return (
    <div
      className={`${ACCOUNT_GREETING_CARD_CLASS} animate-pulse`}
      aria-hidden="true"
    >
      <div className="h-8 w-48 rounded-lg bg-gray-200 lg:h-9 lg:w-56" />
      <div className="mt-3 h-5 w-16 rounded bg-gray-200" />
    </div>
  );
}
