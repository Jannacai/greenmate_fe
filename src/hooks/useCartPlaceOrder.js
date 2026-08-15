'use client';

import { useRef, useTransition } from 'react';
import { handleActionAuthResponse } from '@/lib/auth/navigateSessionClear';
import { guestPlaceOrderAction, placeOrderAction } from '@/lib/actions/checkout';
import { cartShippingSchema } from '@/lib/cart/cartPageUtils';
import { persistLastOrder } from '@/lib/checkout/orderSession';
import { CHECKOUT_SHIPPING_ERROR } from '@/lib/shared/actionError';

function buildClientValidationMessage(fieldErrors, useAddressBook) {
  const errorKeys = Object.keys(fieldErrors);
  const firstVisibleError = fieldErrors.email || fieldErrors.agreePolicy || fieldErrors.note;
  const hiddenAddressError = errorKeys.find((key) => (
    key === 'fullName' || key === 'phone' || key === 'address' || key === 'province'
  ));

  if (firstVisibleError) return firstVisibleError;
  if (useAddressBook && hiddenAddressError === 'phone') {
    return 'Số điện thoại trong địa chỉ giao hàng chưa hợp lệ. Vui lòng cập nhật địa chỉ hoặc chọn địa chỉ khác.';
  }
  if (useAddressBook && hiddenAddressError) {
    return 'Địa chỉ giao hàng chưa đủ thông tin. Vui lòng cập nhật địa chỉ hoặc chọn địa chỉ khác.';
  }
  return CHECKOUT_SHIPPING_ERROR;
}

/**
 * Submit đặt hàng cho cart/checkout.
 *
 * @param {{
 *   checkoutPayloadBase: object,
 *   clearAppliedVoucher: () => void,
 *   form: object,
 *   isDesktopLayout: boolean,
 *   isLoggedIn: boolean,
 *   mobileStep: string,
 *   orderTotal: number,
 *   paymentMethod: string,
 *   router: import('next/navigation').AppRouterInstance,
 *   selectedAddressId: string | null,
 *   selectedItemsLength: number,
 *   setFormErrors: import('react').Dispatch<import('react').SetStateAction<object>>,
 *   setOrderError: (message: string, source?: 'client' | 'review' | 'place') => void,
 *   canPlaceCheckout?: boolean,
 *   checkoutReviewReady?: boolean,
 *   useAddressBook: boolean,
 *   isPlacingRef?: { current: boolean },
 * }} params
 */
export function useCartPlaceOrder({
  canPlaceCheckout = true,
  checkoutPayloadBase,
  checkoutReviewReady = true,
  clearAppliedVoucher,
  form,
  isDesktopLayout,
  isLoggedIn,
  isPlacingRef: externalPlacingRef,
  mobileStep,
  orderTotal,
  paymentMethod,
  router,
  selectedAddressId,
  selectedItemsLength,
  setFormErrors,
  setOrderError,
  useAddressBook,
}) {
  const [isPlacing, startPlace] = useTransition();
  const internalPlacingRef = useRef(false);
  const isPlacingRef = externalPlacingRef ?? internalPlacingRef;

  const goToCheckoutStep = () => {
    if (selectedItemsLength === 0) {
      setOrderError('Vui lòng chọn ít nhất một sản phẩm');
      return;
    }

    setOrderError('');
    router.replace('/cart?step=checkout', { scroll: false });
  };

  const handlePlaceOrder = () => {
    setOrderError('');

    const parsed = cartShippingSchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors = {};
      parsed.error.issues.forEach((issue) => {
        const key = issue.path[0];
        if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
      });
      setFormErrors(fieldErrors);
      setOrderError(buildClientValidationMessage(fieldErrors, useAddressBook));
      return;
    }

    if (selectedItemsLength === 0) {
      setOrderError('Vui lòng chọn ít nhất một sản phẩm');
      return;
    }

    if (!canPlaceCheckout) {
      setOrderError(
        checkoutReviewReady
          ? 'Một số sản phẩm đã chọn không còn đủ nguyên liệu. Vui lòng giảm số lượng hoặc bỏ sản phẩm khỏi giỏ.'
          : 'Đang xác minh giỏ hàng, vui lòng thử lại sau giây lát.',
        'review',
      );
      return;
    }

    startPlace(async () => {
      isPlacingRef.current = true;
      try {
        const orderPayload = {
          ...checkoutPayloadBase,
          shipping: parsed.data,
          paymentMethod,
          ...(useAddressBook && selectedAddressId ? { addressId: selectedAddressId } : {}),
        };

        const result = isLoggedIn
          ? await placeOrderAction(orderPayload)
          : await guestPlaceOrderAction(orderPayload);

        if (handleActionAuthResponse(result)) return;

        if (result.error) {
          // source `place` — review debounce/refresh không được xóa message này.
          setOrderError(result.error, 'place');
          if (result.fieldErrors && typeof result.fieldErrors === 'object') {
            setFormErrors(result.fieldErrors);
          }
          if (result.errorKind === 'stock') {
            router.refresh();
          }
          return;
        }

        clearAppliedVoucher();
        persistLastOrder({
          message: result.message,
          totalCheckout: result.checkoutOrder?.totalCheckout ?? orderTotal,
          isNewCheckoutUser: result.isNewCheckoutUser,
        });

        // Success page chịu trách nhiệm clear cart. Clear tại đây làm /cart render rỗng
        // trước khi Soft Nav commit sang /checkout/thanh-cong, đặc biệt ở guest flow.
        router.replace('/checkout/thanh-cong');
      } finally {
        isPlacingRef.current = false;
      }
    });
  };

  const handlePrimaryAction = () => {
    if (!isDesktopLayout && mobileStep === 'cart') {
      goToCheckoutStep();
      return;
    }
    handlePlaceOrder();
  };

  return {
    handlePlaceOrder,
    handlePrimaryAction,
    isPlacing,
  };
}
