import { create } from 'zustand';
import { lockBodyScroll, unlockBodyScroll } from '@/lib/shared/bodyScrollLock';

/**
 * UI state modal đăng nhập / đăng ký — ephemeral, không mirror session server.
 */
export const useAuthUiStore = create((set) => ({
  isOpen: false,
  mode: 'login',
  returnUrl: '/',
  bannerMessage: null,
  isAccountMenuOpen: false,
  /** Tăng mỗi lần mở modal — remount form, tránh useActionState success cũ */
  authFormEpoch: 0,

  /**
   * @param {{ mode?: 'login' | 'signup', returnUrl?: string, message?: string }} [options]
   */
  openAuth: ({ mode = 'login', returnUrl = '/', message } = {}) => {
    const wasOpen = useAuthUiStore.getState().isOpen;
    if (useAuthUiStore.getState().isAccountMenuOpen) {
      unlockBodyScroll();
    }
    if (!wasOpen) lockBodyScroll();
    set((state) => ({
      isOpen: true,
      isAccountMenuOpen: false,
      mode,
      returnUrl: returnUrl?.startsWith('/') ? returnUrl : '/',
      bannerMessage: message ?? null,
      authFormEpoch: state.authFormEpoch + 1,
    }));
  },

  closeAuth: () => set({ isOpen: false, bannerMessage: null }),

  clearBannerMessage: () => set({ bannerMessage: null }),

  openAccountMenu: () => set({ isAccountMenuOpen: true }),

  closeAccountMenu: () => {
    const wasOpen = useAuthUiStore.getState().isAccountMenuOpen;
    if (wasOpen) unlockBodyScroll();
    set({ isAccountMenuOpen: false });
  },

  toggleAccountMenu: () => set((state) => ({ isAccountMenuOpen: !state.isAccountMenuOpen })),

  /** @param {'login' | 'signup'} mode */
  setMode: (mode) => set({ mode }),
}));
