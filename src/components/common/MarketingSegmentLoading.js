/**
 * Loading mặc định cho route group (marketing) — trung tính, không hero/slider trang chủ.
 * Tránh chớp giao diện home khi reload PDP / PLP / tài khoản (parent loading.js).
 */
export default function MarketingSegmentLoading() {
  return (
    <main
      className="min-h-screen bg-brand-gray"
      aria-busy="true"
      aria-label="Đang tải..."
    />
  );
}
