import Image from 'next/image';
import ProductVoucherStrip from '@/components/product/ProductVoucherStrip';
import {
  PDP_GALLERY_INNER_ROW_CLASS,
  PDP_GALLERY_NAV_VOUCHER_STACK_GAP_CLASS,
  PDP_GALLERY_THUMB_GAP_CLASS,
  PDP_GALLERY_WRAP_CLASS,
  PDP_MAIN_IMAGE_CLASS,
  PDP_MAIN_IMAGE_CONTAINER_CLASS,
  PDP_MAIN_IMAGE_ROUNDED_CLASS,
  PDP_MAIN_IMAGE_SIZES,
  PDP_MAIN_IMAGE_WRAP_CLASS,
  PDP_THUMB_DESKTOP_COLUMN_CLASS,
  PDP_THUMB_DESKTOP_COLUMN_WRAPPER_CLASS,
} from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';

/**
 * Gallery PDP SSR — ảnh đầu + voucher (LCP candidate).
 * Desktop: giữ spacer cột thumb (40px + gap 8px) để khớp ProductGallery overlay — tránh tràn sang cột info.
 * Client ProductGallery overlay absolute inset-0 sau hydrate (§IX).
 *
 * @param {{
 *   image?: string | null,
 *   productName: string,
 *   voucher?: { code?: string, text?: string } | null,
 *   hasMultiple?: boolean,
 *   showThumbColumn?: boolean,
 * }} props
 */
export default function ProductGalleryStatic({
  image,
  productName,
  voucher = null,
  hasMultiple = false,
  showThumbColumn = false,
}) {
  const src = image || '/images/placeholder-product.jpg';
  const hasVoucherStrip = Boolean(voucher);

  return (
    <div className={cn('w-full min-w-0', PDP_GALLERY_WRAP_CLASS)}>
      <div className={cn('flex gap-3', PDP_GALLERY_THUMB_GAP_CLASS, PDP_GALLERY_INNER_ROW_CLASS)}>
        {showThumbColumn ? (
          <div className={PDP_THUMB_DESKTOP_COLUMN_WRAPPER_CLASS} aria-hidden="true">
            <div className={cn(PDP_THUMB_DESKTOP_COLUMN_CLASS, 'opacity-0 pointer-events-none select-none')} />
          </div>
        ) : null}

        <div className={PDP_MAIN_IMAGE_WRAP_CLASS}>
          <div
            className={cn(
              PDP_MAIN_IMAGE_CONTAINER_CLASS,
              PDP_MAIN_IMAGE_ROUNDED_CLASS,
              PDP_MAIN_IMAGE_CLASS,
            )}
          >
            <Image
              src={src}
              alt={productName}
              fill
              priority
              sizes={PDP_MAIN_IMAGE_SIZES}
              quality={90}
              className="object-cover pointer-events-none"
            />
            {hasVoucherStrip ? (
              <div
                className={cn(
                  'absolute inset-x-0 bottom-0 z-20 flex flex-col items-end pointer-events-none',
                  PDP_GALLERY_NAV_VOUCHER_STACK_GAP_CLASS,
                )}
              >
                <div className="w-full pointer-events-auto">
                  <ProductVoucherStrip voucher={voucher} variant="pdp" layout="stack" />
                </div>
              </div>
            ) : (
              <ProductVoucherStrip voucher={voucher} variant="pdp" />
            )}
            {hasMultiple && !hasVoucherStrip ? (
              <span className="sr-only">Nhiều ảnh sản phẩm</span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
