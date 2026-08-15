import {
  ACCOUNT_SECTION_DIVIDER_CLASS,
  ACCOUNT_SECTION_TITLE_CLASS,
  ACCOUNT_SUBSECTION_TITLE_CLASS,
  ACCOUNT_UPDATE_BTN_CLASS,
} from '@/lib/shared/breakpoints';
import {
  formatProfileBirthDate,
  formatProfilePhone,
  formatProfileSex,
} from '@/lib/mappers/profile';
import AccountFieldRow from '@/components/account/AccountFieldRow';

const BIRTHDAY_HINT =
  'Hãy cập nhật ngày sinh để GreenMate gửi cho bạn một phần quà đặc biệt nhé';

/**
 * Panel thông tin tài khoản — Coolmate-like (2 khối + nút CẬP NHẬT).
 *
 * @param {{
 *   profile: {
 *     name: string,
 *     email: string,
 *     phone: string,
 *     sex: string,
 *     birthDate: string | Date | null,
 *   },
 * }} props
 */
export default function AccountInfoPanel({ profile }) {
  const sexLabel = formatProfileSex(profile.sex);
  const birthLabel = formatProfileBirthDate(profile.birthDate);

  return (
    <>
      <section aria-labelledby="account-info-heading">
        <h2 id="account-info-heading" className={ACCOUNT_SECTION_TITLE_CLASS}>
          Thông tin tài khoản
        </h2>

        <dl className="mt-6 lg:mt-8">
          <AccountFieldRow
            label="Họ và tên"
            value={profile.name || null}
          />
          <AccountFieldRow
            label="Số điện thoại"
            value={profile.phone ? formatProfilePhone(profile.phone) : null}
          />
          <AccountFieldRow
            label="Giới tính"
            value={sexLabel}
          />
          <AccountFieldRow
            label="Ngày sinh"
            value={birthLabel}
            hint={!birthLabel ? BIRTHDAY_HINT : undefined}
          />
          <AccountFieldRow label="Chiều cao" />
          <AccountFieldRow label="Cân nặng" />
        </dl>

        <button
          type="button"
          disabled
          title="Sắp ra mắt"
          className={ACCOUNT_UPDATE_BTN_CLASS}
        >
          Cập nhật
        </button>
      </section>

      <div className={ACCOUNT_SECTION_DIVIDER_CLASS} aria-hidden="true" />

      <section aria-labelledby="account-login-heading">
        <h3 id="account-login-heading" className={ACCOUNT_SUBSECTION_TITLE_CLASS}>
          Thông tin đăng nhập
        </h3>

        <dl className="mt-5">
          <AccountFieldRow
            label="Email"
            value={profile.email || null}
          />
          <AccountFieldRow
            label="Mật khẩu"
            value="••••••••"
          />
        </dl>

        <button
          type="button"
          disabled
          title="Sắp ra mắt"
          className={ACCOUNT_UPDATE_BTN_CLASS}
        >
          Cập nhật
        </button>
      </section>
    </>
  );
}
