import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import {
  CATEGORY_CARD_IMAGE_CLASS,
  CATEGORY_CARD_IMAGE_SIZES,
  CATEGORY_CARD_LABEL_CLASS,
  CATEGORY_CARD_SIZE_CLASS,
} from '@/lib/shared/breakpoints';

/**
 * Card danh mục cấp 2 — Server Component (không hydrate client).
 *
 * @param {{
 *   item: { id: string, name: string, slug: string, img: string },
 *   imagePriority?: boolean,
 * }} props
 */
export default function CategoryMenuCardStatic({ item, imagePriority = false }) {
  return (
    <li className={cn('group flex-shrink-0 flex flex-col items-center', CATEGORY_CARD_SIZE_CLASS)}>
      <Link
        href={`/danh-muc/${item.slug}`}
        aria-label={`Xem danh mục ${item.name}`}
        className="flex flex-col items-center w-full"
      >
        <div
          className={cn(
            'relative overflow-hidden rounded-2xl bg-gray-100 flex-shrink-0',
            CATEGORY_CARD_IMAGE_CLASS,
          )}
        >
          <Image
            src={item.img}
            alt={item.name}
            fill
            sizes={CATEGORY_CARD_IMAGE_SIZES}
            quality={85}
            priority={imagePriority}
            fetchPriority={imagePriority ? 'high' : 'low'}
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        <span className={CATEGORY_CARD_LABEL_CLASS}>
          {item.name}
        </span>
      </Link>
    </li>
  );
}
