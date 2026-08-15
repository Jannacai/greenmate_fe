import { cn } from '@/lib/utils';
import { PAGE_INNER_CLASS, PAGE_OUTER_CLASS } from '@/lib/shared/pageLayout';

/**
 * Container ngang chuẩn Coolmate:
 * - Mobile + iPad: padding 20px · Desktop: 60px
 * - Lớp trong: max-width 1440px căn giữa (không thêm padding ngang)
 */
export default function PageContainer({ children, className, innerClassName }) {
  return (
    <div className={cn(PAGE_OUTER_CLASS, className)}>
      <div className={cn(PAGE_INNER_CLASS, innerClassName)}>{children}</div>
    </div>
  );
}
