/**
 * Map profile tipjs → UI tài khoản storefront.
 *
 * @param {object} raw
 */
export function mapProfileForAccount(raw) {
  const data = raw?.metadata ?? raw ?? {};

  return {
    id: data._id ? String(data._id) : '',
    memberCode: data.user_id ? String(data.user_id) : '',
    name: data.user_name ?? '',
    email: data.user_email ?? '',
    phone: data.user_phone ?? '',
    avatar: data.user_avatar ?? '',
    sex: data.user_sex ?? '',
    status: data.user_status ?? 'active',
    birthDate: data.user_date_of_birth ?? null,
  };
}

/**
 * @param {string} [sex]
 */
export function formatProfileSex(sex) {
  const value = String(sex ?? '').trim().toLowerCase();
  if (!value) return null;
  if (value === 'male') return 'Nam';
  if (value === 'female') return 'Nữ';
  if (value === 'other') return 'Khác';
  return null;
}

/**
 * @param {string | Date | null | undefined} birthDate
 */
export function formatProfileBirthDate(birthDate) {
  if (!birthDate) return null;
  const d = birthDate instanceof Date ? birthDate : new Date(birthDate);
  if (Number.isNaN(d.getTime())) return null;
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * @param {string} [phone]
 */
export function formatProfilePhone(phone) {
  const value = String(phone ?? '').trim();
  if (!value) return '—';
  if (value.length === 10) {
    return `${value.slice(0, 4)} ${value.slice(4, 7)} ${value.slice(7)}`;
  }
  return value;
}
