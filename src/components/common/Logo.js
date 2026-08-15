import Link from 'next/link';
import Image from 'next/image';

export default function Logo() {
  return (
    <Link href="/" aria-label="Trang chủ GreenMate">
      <Image
        src="/images/logo.png"
        alt="GreenMate - Hạt dinh dưỡng khô và sữa hạt organic"
        width={150}
        height={50}
        sizes="(min-width: 1024px) 90px, 36px"
        className="h-[35px] w-auto lg:h-[50px]"
        style={{ width: 'auto', height: 'auto' }}
      />
    </Link>
  );
}
