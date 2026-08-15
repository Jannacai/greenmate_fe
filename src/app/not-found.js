import Link from 'next/link';

export const metadata = {
  title: 'Không tìm thấy trang | GreenMate',
  description: 'Trang bạn đang tìm kiếm không tồn tại. Quay về trang chủ GreenMate.',
};

export default function NotFound() {
  return (
    <main className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
      <p className="text-8xl font-bold text-brand-primary mb-4 leading-none">404</p>
      <h1 className="text-2xl lg:text-3xl font-bold text-brand-dark mb-3">
        Trang không tồn tại
      </h1>
      <p className="text-gray-600 text-sm lg:text-base mb-8 max-w-md">
        Đường dẫn bạn truy cập không tồn tại hoặc đã bị xóa.
        Thử kiểm tra lại URL hoặc quay về trang chủ.
      </p>
      <Link
        href="/"
        className="inline-flex items-center justify-center
          bg-brand-primary text-white font-semibold text-sm lg:text-base
          px-6 py-3 rounded-full
          hover:bg-brand-primary/85 transition-[background-color] duration-200"
      >
        Về trang chủ
      </Link>
    </main>
  );
}
