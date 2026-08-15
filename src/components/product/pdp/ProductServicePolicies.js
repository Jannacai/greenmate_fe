import { IconTruck, IconRotate, IconPhone, IconMapPin } from '@/components/product/pdp/PdpIcons';

const POLICIES = [
  {
    icon: 'rotate',
    text: 'Đổi trả dễ dàng — liên hệ qua hotline hoặc Zalo',
  },
  {
    icon: 'badge',
    badge: '30',
    text: '30 ngày đổi trả (sản phẩm chưa mở niêm phong, còn nguyên tem)',
  },
  {
    icon: 'phone',
    text: 'Hotline hỗ trợ từ 8h30 – 22h mỗi ngày',
  },
  {
    icon: 'map',
    text: 'Giao hàng toàn quốc, hoàn tiền 2–3 ngày làm việc',
  },
];

function PolicyIcon({ type }) {
  if (type === 'phone') return <IconPhone className="w-4 h-4" />;
  if (type === 'map') return <IconMapPin className="w-4 h-4" />;
  return <IconRotate className="w-4 h-4" />;
}

/**
 * Lưới chính sách dịch vụ 2×2 — kiểu Coolmate.
 */
export default function ProductServicePolicies() {
  return (
    <div className="rounded-xl bg-brand-gray border border-gray-400 p-3 lg:p-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-4">
        {POLICIES.map((item, idx) => (
          <div key={idx} className="flex items-start gap-2.5 min-w-0">
            <div className="relative flex-shrink-0 w-8 h-8 rounded-full border border-brand-dark flex items-center justify-center text-brand-dark">
              {item.badge ? (
                <span className="text-[10px] font-bold">{item.badge}</span>
              ) : (
                <PolicyIcon type={item.icon} />
              )}
            </div>
            <p className="text-[11px] lg:text-xs text-brand-dark font-semibold leading-snug pt-0.5 min-w-0">
              {item.text}
            </p>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-gray-400 text-[11px] lg:text-xs text-brand-dark font-semibold min-w-0">
        <IconTruck className="w-3.5 h-3.5 flex-shrink-0 text-brand-dark" />
        <span>Miễn phí vận chuyển đơn từ 299.000đ</span>
      </div>
    </div>
  );
}
