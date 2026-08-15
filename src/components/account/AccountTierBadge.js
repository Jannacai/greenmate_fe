import {
  ACCOUNT_TIER_BADGE_ICON_CLASS,
  ACCOUNT_TIER_BADGE_LABEL_CLASS,
  ACCOUNT_TIER_BADGE_ROW_CLASS,
} from '@/lib/shared/breakpoints';

/**
 * Hạng thành viên — nhãn + icon (Coolmate-like, giai đoạn cố định MỚI).
 */
export default function AccountTierBadge() {
  return (
    <p className={ACCOUNT_TIER_BADGE_ROW_CLASS}>
      <span className={ACCOUNT_TIER_BADGE_LABEL_CLASS}>MỚI</span>
      <span className={ACCOUNT_TIER_BADGE_ICON_CLASS} aria-hidden="true">
        ♛
      </span>
    </p>
  );
}
