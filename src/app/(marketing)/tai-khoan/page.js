import AccountInfoPanel from '@/components/account/AccountInfoPanel';
import AccountShell from '@/components/account/AccountShell';
import { getMyProfile } from '@/lib/api/profile';
import { requireUserSessionPage } from '@/lib/auth/requireUserSessionPage';

export const metadata = {
  title: 'Thông tin tài khoản | GreenMate',
  description: 'Xem và quản lý thông tin tài khoản GreenMate của bạn.',
};

export default async function AccountProfilePage() {
  await requireUserSessionPage('/tai-khoan');

  let profile = null;
  let fetchError = null;

  try {
    profile = await getMyProfile();
  } catch (err) {
    fetchError = err?.message ?? 'Không tải được thông tin tài khoản';
  }

  return (
    <AccountShell activeKey="info">
      {fetchError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {fetchError}
        </div>
      ) : profile ? (
        <AccountInfoPanel profile={profile} />
      ) : null}
    </AccountShell>
  );
}
