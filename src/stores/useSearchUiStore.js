import { create } from 'zustand';
import { lockBodyScroll, unlockBodyScroll } from '@/lib/shared/bodyScrollLock';

/**
 * UI state modal tìm kiếm — ephemeral (Coolmate search overlay).
 */
export const useSearchUiStore = create((set) => ({
  isOpen: false,

  openSearch: () => {
    const wasOpen = useSearchUiStore.getState().isOpen;
    if (!wasOpen) lockBodyScroll();
    set({ isOpen: true });
  },

  closeSearch: () => {
    unlockBodyScroll();
    set({ isOpen: false });
  },
}));
