import { cn } from '@/lib/utils';
import {
  PDP_GALLERY_COLUMN_CLASS,
  PDP_GALLERY_INNER_ROW_CLASS,
  PDP_GALLERY_THUMB_GAP_CLASS,
  PDP_IMAGE_CONTENT_GAP_CLASS,
  PDP_INFO_COLUMN_CLASS,
  PDP_LAYOUT_CLASS,
  PDP_MAIN_BOX_INNER_CLASS,
  PDP_MAIN_BOX_OUTER_CLASS,
  PDP_MAIN_IMAGE_CLASS,
  PDP_MAIN_IMAGE_ROUNDED_CLASS,
  PDP_BREADCRUMB_ALIGN_MAIN_IMAGE_CLASS,
} from '@/lib/shared/breakpoints';

/**
 * Shell PDP khi soft-nav — layout trống, không pulse xám (Coolmate production).
 * Prefetch + SSR thay thế nhanh; giữ min-height tránh nhảy layout.
 */
export function ProductDetailShell({ className, showBreadcrumbSpacer = true }) {
  return (
    <div className={className}>
      {showBreadcrumbSpacer ? (
        <div
          className={cn('mb-4 lg:mb-6 min-h-[14px]', PDP_BREADCRUMB_ALIGN_MAIN_IMAGE_CLASS)}
          aria-hidden
        />
      ) : null}

      <div className={cn(PDP_LAYOUT_CLASS, PDP_IMAGE_CONTENT_GAP_CLASS)}>
        <div className={PDP_GALLERY_COLUMN_CLASS} aria-hidden>
          <div className={cn('flex gap-3', PDP_GALLERY_THUMB_GAP_CLASS, PDP_GALLERY_INNER_ROW_CLASS)}>
            <div className="hidden lg:block w-10 shrink-0" />
            <div className={cn('bg-white shrink-0', PDP_MAIN_IMAGE_ROUNDED_CLASS, PDP_MAIN_IMAGE_CLASS)} />
          </div>
        </div>
        <div
          className={cn('mt-6 lg:mt-0 min-w-0 min-h-[320px] lg:min-h-[480px]', PDP_INFO_COLUMN_CLASS)}
          aria-hidden
        />
      </div>
    </div>
  );
}

/**
 * loading.js route PDP — shell trắng, không skeleton pulse.
 */
export default function ProductDetailLoadingShell() {
  return (
    <main className="bg-white min-h-screen" aria-busy="true" aria-label="Đang tải sản phẩm">
      <section className={cn(PDP_MAIN_BOX_OUTER_CLASS, 'pt-4 lg:pt-6')}>
        <div className={PDP_MAIN_BOX_INNER_CLASS}>
          <ProductDetailShell />
        </div>
      </section>
    </main>
  );
}
