import AccountTierBadge from '@/components/account/AccountTierBadge';
import { getMyProfile } from '@/lib/api/profile';
import {
  ACCOUNT_GREETING_CARD_CLASS,
  ACCOUNT_GREETING_TITLE_CLASS,
} from '@/lib/shared/breakpoints';

/**
 * Box chào trên cùng trang tài khoản — chỉ desktop (Coolmate-like).
 * `getMyProfile` dedupe trong cùng request qua React cache().
 */
export default async function AccountGreetingCard() {
  let displayName = 'bạn';

  try {
    const profile = await getMyProfile();
    displayName = profile?.name?.trim() || 'bạn';
  } catch {
    displayName = 'bạn';
  }

  return (
    <section className={ACCOUNT_GREETING_CARD_CLASS} aria-label="Lời chào">
      <h1 className={ACCOUNT_GREETING_TITLE_CLASS}>Chào {displayName}</h1>
      <AccountTierBadge />
    </section>
  );
}
