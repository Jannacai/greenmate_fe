'use client';

import { useCallback, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { logoutClientAction } from '@/lib/actions/auth';
import { clearCartUiSummary } from '@/lib/cart/cartOwnership';
import { useAuthUiStore } from '@/stores/useAuthUiStore';
import { useSessionStore } from '@/stores/useSessionStore';

/**
 * Đăng xuất client — header menu hoặc trang tài khoản.
 */
export function useClientLogout() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const closeAccountMenu = useAuthUiStore((s) => s.closeAccountMenu);

  const logout = useCallback(() => {
    startTransition(async () => {
      await logoutClientAction();
      useSessionStore.getState().clearSession();
      clearCartUiSummary();
      closeAccountMenu();
      router.push('/');
      router.refresh();
    });
  }, [closeAccountMenu, router]);

  return { logout, isPending };
}
