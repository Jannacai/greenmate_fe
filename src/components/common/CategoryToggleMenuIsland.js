import { getCategoryMenuTabs } from '@/lib/api/category';
import CategoryToggleMenu from '@/components/common/CategoryToggleMenu';
import CategoryMenuPanelStatic from '@/components/common/CategoryMenuPanelStatic';

/**
 * SSR menu danh mục cấp 2 — data cache `'use cache'` trong getCategoryMenuTabs.
 * Card render Server Component; client shell chỉ toggle tab.
 */
export default async function CategoryToggleMenuIsland({
  isPage = false,
  activeType = 'hat',
}) {
  const tabsData = await getCategoryMenuTabs();

  if (isPage) {
    const items = tabsData[activeType] ?? [];
    return (
      <CategoryToggleMenu
        isPage
        activeType={activeType}
        tabsData={tabsData}
        singlePanel={(
          <CategoryMenuPanelStatic
            items={items}
            panelId={`tabpanel-${activeType}`}
          />
        )}
      />
    );
  }

  return (
    <CategoryToggleMenu
      tabsData={tabsData}
      hatPanel={(
        <CategoryMenuPanelStatic
          items={tabsData.hat ?? []}
          panelId="tabpanel-hat"
        />
      )}
      suaPanel={(
        <CategoryMenuPanelStatic
          items={tabsData.sua ?? []}
          panelId="tabpanel-sua"
        />
      )}
    />
  );
}
