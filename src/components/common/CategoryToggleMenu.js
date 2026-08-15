'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import PageContainer from '@/components/common/PageContainer';
import {
  CATEGORY_L1_SUBCATEGORY_SECTION_CLASS,
  CATEGORY_TOGGLE_MENU_SECTION_CLASS,
  CATEGORY_TOGGLE_TAB_ACTIVE_CLASS,
  CATEGORY_TOGGLE_TAB_BUTTON_CLASS,
  CATEGORY_TOGGLE_TAB_INACTIVE_CLASS,
} from '@/lib/shared/breakpoints';

const TABS = [
  { key: 'hat', label: 'Hạt Dinh Dưỡng' },
  { key: 'sua', label: 'Sữa Hạt Organic' },
];

/**
 * Client shell — chỉ tab toggle + visibility.
 * Card render từ Server Component (hatPanel / suaPanel) — không hydrate ảnh.
 *
 * @param {{
 *   tabsData?: { hat?: object[], sua?: object[] },
 *   isPage?: boolean,
 *   activeType?: 'hat' | 'sua',
 *   hatPanel?: React.ReactNode,
 *   suaPanel?: React.ReactNode,
 *   singlePanel?: React.ReactNode,
 * }} props
 */
export default function CategoryToggleMenu({
  tabsData = { hat: [], sua: [] },
  isPage = false,
  activeType = 'hat',
  hatPanel = null,
  suaPanel = null,
  singlePanel = null,
}) {
  const [activeTab, setActiveTab] = useState('hat');
  /** Chỉ mount panel đã xem — tránh tab ẩn tải ảnh gây chớp */
  const [visitedTabs, setVisitedTabs] = useState(() => new Set(['hat']));

  const hasAnyItems =
    (tabsData.hat?.length ?? 0) + (tabsData.sua?.length ?? 0) > 0;

  const preloadTabImages = (items = []) => {
    items.forEach((item) => {
      const img = new window.Image();
      img.src = item.img;
    });
  };

  const selectTab = (key) => {
    setActiveTab(key);
    setVisitedTabs((prev) => new Set(prev).add(key));
    preloadTabImages(tabsData[key]);
  };

  return (
    <section
      aria-label="Danh mục sản phẩm"
      className={isPage ? CATEGORY_L1_SUBCATEGORY_SECTION_CLASS : CATEGORY_TOGGLE_MENU_SECTION_CLASS}
    >
      <PageContainer>
        {!isPage && (
          <div
            className="flex items-center gap-2 mb-4 lg:mb-6"
            role="tablist"
            aria-label="Chọn nhóm sản phẩm"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`tabpanel-${tab.key}`}
                  onClick={() => selectTab(tab.key)}
                  className={cn(
                    CATEGORY_TOGGLE_TAB_BUTTON_CLASS,
                    'transition-colors duration-200 cursor-pointer',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent-deep/50',
                    isActive
                      ? CATEGORY_TOGGLE_TAB_ACTIVE_CLASS
                      : CATEGORY_TOGGLE_TAB_INACTIVE_CLASS,
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {!hasAnyItems && (
          <p className="mb-4 text-sm text-gray-500">
            Chưa có loại sản phẩm hiển thị. Trong admin, bật &quot;Hiển thị trên storefront&quot; khi tạo danh mục.
          </p>
        )}

        {isPage ? (
          singlePanel
        ) : (
          <div className="grid">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.key;
              const panel = tab.key === 'hat' ? hatPanel : suaPanel;
              if (!visitedTabs.has(tab.key)) return null;

              return (
                <div
                  key={tab.key}
                  className={cn(
                    'col-start-1 row-start-1 min-w-0',
                    !isActive && 'invisible pointer-events-none',
                  )}
                >
                  {panel}
                </div>
              );
            })}
          </div>
        )}
      </PageContainer>
    </section>
  );
}
