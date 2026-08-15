import { create } from 'zustand';

/**
 * UI session user storefront — mirror cookie/server, không thay JWT server-side.
 *
 * Nguồn sự thật: cookie httpOnly + Server Actions.
 * Ghi session: `StorefrontSessionGate` · login modal · logout — cart chỉ đọc.
 */
export const useSessionStore = create((set) => ({
  isLoggedIn: false,
  /** true sau lần đọc session đầu — tránh guest click icon user mở modal nhầm */
  sessionResolved: false,

  setLoggedIn: (isLoggedIn) => set({ isLoggedIn, sessionResolved: true }),

  clearSession: () => set({ isLoggedIn: false, sessionResolved: true }),
}));
