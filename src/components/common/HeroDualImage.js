import { cn } from '@/lib/utils';

/**
 * Hero banner — 2 ảnh tách viewport (§VI-B I.2).
 * Mặc định: phone + iPad (<1024) mobileImg · desktop (lg+) desktopImg.
 * `desktopFrom="md"`: iPad 768+ dùng desktopImg (CategoryHeroBanner).
 *
 * @param {'flow' | 'cover'} mode
 *   flow  — w-full h-auto
 *   cover — fill khung aspect-ratio (hero slider, category strip)
 * @param {'md' | 'lg'} [desktopFrom='lg']
 */
export default function HeroDualImage({
  mobileImg,
  desktopImg,
  alt,
  mobileW,
  mobileH,
  desktopW,
  desktopH,
  priority = false,
  mode = 'flow',
  desktopFrom = 'lg',
  className,
}) {
  const loadProps = priority
    ? { fetchPriority: 'high', loading: 'eager' }
    : { loading: 'lazy' };

  const coverClass =
    'absolute inset-0 w-full h-full object-cover object-center [backface-visibility:hidden]';
  const flowClass = 'w-full h-auto block';

  const mobileHideClass = desktopFrom === 'md' ? 'md:hidden' : 'lg:hidden';
  const desktopShowClass = desktopFrom === 'md' ? 'hidden md:block' : 'hidden lg:block';

  const mobileClass = cn(
    mobileHideClass,
    mode === 'cover' ? coverClass : flowClass,
    className,
  );

  const desktopClass = cn(
    desktopShowClass,
    mode === 'cover' ? coverClass : flowClass,
    className,
  );

  const images = (
    <>
      <img
        src={mobileImg}
        alt={alt}
        width={mobileW}
        height={mobileH}
        decoding="async"
        {...loadProps}
        className={mobileClass}
      />
      <img
        src={desktopImg}
        alt={alt}
        width={desktopW}
        height={desktopH}
        decoding="async"
        {...loadProps}
        className={desktopClass}
      />
    </>
  );

  if (mode === 'cover') {
    return (
      <div className="relative w-full h-full overflow-hidden">
        {images}
      </div>
    );
  }

  return images;
}
