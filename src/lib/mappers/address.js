/**
 * Map UserAddress API → form checkout / UI.
 */

/**
 * @typedef {Object} UserAddressItem
 * @property {string} id
 * @property {string} label
 * @property {'anh' | 'chi'} salutation
 * @property {string} fullName
 * @property {string} phone
 * @property {string} email
 * @property {string} address
 * @property {string} province
 * @property {string} country
 * @property {boolean} isDefault
 */

/**
 * @param {Record<string, unknown>} raw
 * @returns {UserAddressItem | null}
 */
export function mapUserAddress(raw) {
  if (!raw || typeof raw !== 'object') return null;

  return {
    id: raw._id ? String(raw._id) : String(raw.id ?? ''),
    label: String(raw.label ?? raw.address_label ?? ''),
    salutation: raw.salutation === 'chi' || raw.address_salutation === 'chi' ? 'chi' : 'anh',
    fullName: String(raw.fullName ?? raw.address_full_name ?? ''),
    phone: String(raw.phone ?? raw.address_phone ?? ''),
    email: String(raw.email ?? raw.address_email ?? ''),
    address: String(raw.address ?? raw.address_line ?? ''),
    province: String(raw.province ?? raw.address_province ?? ''),
    country: String(raw.country ?? raw.address_country ?? 'Việt Nam'),
    isDefault: Boolean(raw.isDefault ?? raw.address_is_default),
  };
}

/**
 * @param {UserAddressItem} address
 */
export function mapAddressToCheckoutForm(address) {
  return {
    salutation: address.salutation === 'chi' ? 'chi' : 'anh',
    fullName: address.fullName,
    phone: normalizeAddressPhoneForCheckout(address.phone),
    email: address.email,
    address: address.address,
    province: address.province,
  };
}

/**
 * Checkout schema yêu cầu SĐT VN dạng bắt đầu bằng 0.
 * API/address book có thể lưu số dạng national `912345678` hoặc `+84...`.
 *
 * @param {string} phone
 */
export function normalizeAddressPhoneForCheckout(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '');
  if (!digits) return '';

  if (digits.startsWith('0')) return digits;
  if (digits.startsWith('84') && digits.length >= 11) {
    return `0${digits.slice(2)}`;
  }
  if (digits.length === 9) {
    return `0${digits}`;
  }
  return digits;
}

/**
 * @param {Array<Record<string, unknown>>} items
 */
export function mapUserAddressList(items) {
  if (!Array.isArray(items)) return [];
  return items.map(mapUserAddress).filter(Boolean);
}

/**
 * @param {UserAddressItem} address
 */
export function formatAddressRecipientLine(address) {
  const salutation = address.salutation === 'chi' ? 'Chị' : 'Anh';
  return `${salutation} ${address.fullName} · ${address.phone}`;
}

/**
 * @param {UserAddressItem} address
 */
export function formatAddressLocationLine(address) {
  const parts = [address.address, address.province].filter(Boolean);
  return parts.join(', ');
}

/**
 * @param {UserAddressItem} address
 */
export function formatAddressLabel(address) {
  if (address.label?.trim()) return address.label.trim();
  if (address.isDefault) return 'Địa chỉ mặc định';
  return 'Địa chỉ giao hàng';
}

/**
 * SĐT hiển thị quốc tế — VD `0356680060` → `(+84) 356680060`.
 *
 * @param {string} phone
 */
export function formatAddressPhoneInternational(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '');
  if (!digits) return '';

  let national = digits;
  if (digits.startsWith('84') && digits.length >= 11) {
    national = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length >= 10) {
    national = digits.slice(1);
  }

  return `(+84) ${national}`;
}

/**
 * @param {string} phone
 */
export function formatAddressPhoneMasked(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '');
  if (digits.length >= 10 && digits.startsWith('0')) {
    return `(+84) ${digits.slice(1, 3)}...`;
  }
  if (digits.length >= 9) {
    return `(+84) ${digits.slice(0, 2)}...`;
  }
  return phone || '';
}

/**
 * Dòng tên + SĐT đầy đủ trên box checkout.
 *
 * @param {UserAddressItem} address
 */
export function formatAddressBoxRecipientLine(address) {
  return `${address.fullName} ${formatAddressPhoneInternational(address.phone)}`.trim();
}

/**
 * Dòng tên + SĐT rút gọn — dùng trong sổ địa chỉ (list).
 *
 * @param {UserAddressItem} address
 */
export function formatAddressCheckoutNameLine(address) {
  return `${address.fullName} ${formatAddressPhoneMasked(address.phone)}`.trim();
}
