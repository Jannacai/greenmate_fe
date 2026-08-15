import { cn } from '@/lib/utils';
import CategoryMenuCardStatic from '@/components/common/CategoryMenuCardStatic';

const LIST_CLASS =
  'scrollbar-none flex flex-row flex-nowrap overflow-x-auto gap-[13px] m-0 p-0 list-none';

/**
 * Hàng card danh mục — Server Component.
 *
 * @param {{
 *   items: Array<{ id: string, name: string, slug: string, img: string }>,
 *   panelId: string,
 *   imagePriority?: boolean,
 *   className?: string,
 *   ariaHidden?: boolean,
 * }} props
 */
export default function CategoryMenuPanelStatic({
  items = [],
  panelId,
  imagePriority = false,
  className,
  ariaHidden,
}) {
  return (
    <ul
      id={panelId}
      role="tabpanel"
      aria-hidden={ariaHidden}
      className={cn(LIST_CLASS, className)}
      style={{ scrollbarWidth: 'none' }}
    >
      {items.map((item, index) => (
        <CategoryMenuCardStatic
          key={item.id}
          item={item}
          imagePriority={imagePriority && index < 4}
        />
      ))}
    </ul>
  );
}
