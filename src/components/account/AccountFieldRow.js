import { cn } from '@/lib/utils';
import {
  ACCOUNT_FIELD_HINT_CLASS,
  ACCOUNT_FIELD_LABEL_CLASS,
  ACCOUNT_FIELD_ROW_CLASS,
  ACCOUNT_FIELD_VALUE_CLASS,
} from '@/lib/shared/breakpoints';

/**
 * Một dòng label / giá trị trong panel tài khoản.
 *
 * @param {{
 *   label: string,
 *   value?: React.ReactNode,
 *   hint?: string,
 * }} props
 */
export default function AccountFieldRow({ label, value, hint }) {
  return (
    <div className={ACCOUNT_FIELD_ROW_CLASS}>
      <dt className={ACCOUNT_FIELD_LABEL_CLASS}>{label}</dt>
      <dd className={cn(ACCOUNT_FIELD_VALUE_CLASS, hint && !value && ACCOUNT_FIELD_HINT_CLASS)}>
        {value ?? hint ?? 'Chưa cập nhật'}
      </dd>
    </div>
  );
}
