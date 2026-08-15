import "./globals.css";
import { montserrat } from "@/lib/fonts/montserrat";
import StorefrontSessionGate from "@/components/layout/StorefrontSessionGate";
import CartUiOverlays from "@/components/features/CartMini/CartUiOverlays";
import FooterLoader from "@/components/layout/FooterLoader";
import WebVitalsLoader from "@/components/common/WebVitalsLoader";
import NavigationProgressLoader from "@/components/common/NavigationProgressLoader";

export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? 'https://greenmate.vn'
  ),
  title: "GreenMate - Hạt Dinh Dưỡng & Sữa Hạt Organic Cao Cấp",
  description: "Mua sắm hạt dinh dưỡng khô, hạt healthy và sữa hạt tự nhiên chuẩn organic. Giao hàng siêu tốc, đóng gói thân thiện môi trường theo phong cách tối giản.",
  openGraph: {
    siteName: 'GreenMate',
    locale: 'vi_VN',
    type: 'website',
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${montserrat.variable} font-sans antialiased bg-brand-gray text-brand-dark`}
      >
        <NavigationProgressLoader />
        <WebVitalsLoader />
        <StorefrontSessionGate />
        <CartUiOverlays />
        {children}
        <FooterLoader />
      </body>
    </html>
  );
}
