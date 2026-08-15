/**
 * Menu sidebar tài khoản — nguồn sự thật (Coolmate-like).
 * @type {Array<{
 *   key: string,
 *   label: string,
 *   href?: string,
 *   soon?: boolean,
 *   icon: 'user' | 'gift' | 'orders' | 'coin' | 'voucher' | 'address' | 'review' | 'help' | 'logout',
 * }>}
 */
export const ACCOUNT_NAV_ITEMS = [
  { key: 'info', label: 'Thông tin tài khoản', href: '/tai-khoan', icon: 'user' },
  { key: 'refer', label: 'Giới thiệu bạn bè', soon: true, icon: 'gift' },
  { key: 'orders', label: 'Lịch sử đơn hàng', href: '/tai-khoan/don-hang', icon: 'orders' },
  { key: 'rewards', label: 'Lịch sử điểm thưởng', soon: true, icon: 'coin' },
  { key: 'vouchers', label: 'Ví Voucher', soon: true, icon: 'voucher' },
  { key: 'addresses', label: 'Sổ địa chỉ', href: '/tai-khoan/dia-chi', icon: 'address' },
  { key: 'reviews', label: 'Đánh giá và phản hồi', soon: true, icon: 'review' },
  { key: 'faq', label: 'Chính sách & Câu hỏi thường gặp', href: '/faq', icon: 'help' },
];
