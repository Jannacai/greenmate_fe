'use client';

import AddToCartSuccessModal from '@/components/features/CartMini/AddToCartSuccessModal';
import SearchModal from '@/components/features/SearchModal/SearchModal';
import AuthModal from '@/components/auth/AuthModal';
import AuthUrlListener from '@/components/auth/AuthUrlListener';

/**
 * Overlay giỏ hàng + auth + tìm kiếm toàn app — mount một lần ở root layout.
 */
export default function CartUiOverlays() {
  return (
    <>
      <AddToCartSuccessModal />
      <SearchModal />
      <AuthUrlListener />
      <AuthModal />
    </>
  );
}
