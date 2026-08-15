import AccountAddressBook from '@/components/account/AccountAddressBook';
import AccountShell from '@/components/account/AccountShell';
import { getUserAddresses } from '@/lib/api/address';
import { getMyProfile } from '@/lib/api/profile';
import { requireUserSessionPage } from '@/lib/auth/requireUserSessionPage';

export const metadata = {
  title: 'Sổ địa chỉ | GreenMate',
  description: 'Quản lý địa chỉ nhận hàng trong tài khoản GreenMate.',
};

export default async function AccountAddressesPage() {
  await requireUserSessionPage('/tai-khoan/dia-chi');

  let addresses = [];
  let defaultEmail = '';
  let fetchError = null;

  try {
    const [addressItems, profile] = await Promise.all([
      getUserAddresses(),
      getMyProfile().catch(() => null),
    ]);
    addresses = addressItems;
    defaultEmail = profile?.email ?? '';
  } catch (err) {
    fetchError = err?.message ?? 'Không tải được sổ địa chỉ';
  }

  return (
    <AccountShell activeKey="addresses">
      {fetchError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {fetchError}
        </div>
      ) : (
        <AccountAddressBook
          initialAddresses={addresses}
          defaultEmail={defaultEmail}
        />
      )}
    </AccountShell>
  );
}
