'use client';

import {
  useMemo,
  useRef,
  useState,
} from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import PageContainer from '@/components/common/PageContainer';
import CartCheckbox from '@/components/cart/CartCheckbox';
import CartItemRow from '@/components/cart/CartItemRow';
import CartShippingSection from '@/components/cart/CartShippingSection';
import CartPaymentSection from '@/components/cart/CartPaymentSection';
import CartSummaryPanel from '@/components/cart/CartSummaryPanel';
import CartStickyBar from '@/components/cart/CartStickyBar';
import CartVoucherSection from '@/components/cart/CartVoucherSection';
import CartVoucherWalletPanel from '@/components/cart/CartVoucherWalletPanel';
import CartAddressBookModal from '@/components/cart/CartAddressBookModal';
import CartAddressBookMobilePage from '@/components/cart/CartAddressBookMobilePage';
import CartAddressFormMobilePage from '@/components/cart/CartAddressFormMobilePage';
import CartEmptyState from '@/components/cart/CartEmptyState';
import CartPageSkeleton from '@/components/cart/CartPageSkeleton';
import CartCheckoutMobileHeader from '@/components/cart/CartCheckoutMobileHeader';
import CartCheckoutOptionsSection from '@/components/cart/CartCheckoutOptionsSection';
import CartOrderDetailsSection from '@/components/cart/CartOrderDetailsSection';
import {
  calcSelectedSavings,
  calcSelectedSellingSubtotal,
  calcSelectedSubtotal,
} from '@/lib/cart/cartPageUtils';
import { CART_BULK_ORDER_MESSAGE, sumCartItemQuantities } from '@/lib/cart/cartLimits';
import { useClientHydrated } from '@/hooks/useClientHydrated';
import { useCartAddressBook } from '@/hooks/useCartAddressBook';
import { useCartCheckoutForm } from '@/hooks/useCartCheckoutForm';
import { useCartCheckoutReview } from '@/hooks/useCartCheckoutReview';
import { useCartPageSource } from '@/hooks/useCartPageSource';
import { useCartPlaceOrder } from '@/hooks/useCartPlaceOrder';
import { useCartVoucher } from '@/hooks/useCartVoucher';
import { useIsDesktop } from '@/hooks/useBreakpoint';
import {
  CART_CHECKOUT_MOBILE_BOTTOM_PADDING_CLASS,
  CART_PAGE_BOTTOM_PADDING_CLASS,
  CART_PAGE_CONTAINER_CLASS,
  CART_PAGE_TITLE_CLASS,
  CART_LIST_SECTION_CLASS,
  CART_LIST_HEADER_ROW_CLASS,
  CART_SELECT_ALL_LABEL_CLASS,
  CART_DELETE_ALL_BTN_CLASS,
  CART_PAGE_MOBILE_SHELL_CLASS,
  CART_DESKTOP_CART_TITLE_CLASS,
  CART_DESKTOP_COLUMN_SECTION_OFFSET_CLASS,
} from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';
import { useCartUiStore } from '@/stores/useCartUiStore';

export default function CartPageView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hydrated = useClientHydrated();
  const isDesktopLayout = useIsDesktop();
  const stepParam = searchParams.get('step');
  const mobileStep = stepParam === 'checkout'
    ? 'checkout'
    : stepParam === 'addresses'
      ? 'addresses'
      : stepParam === 'address-form'
        ? 'address-form'
        : 'cart';

  const pathname = usePathname();
  const {
    allSelected,
    cartActionError,
    cartId,
    displayItems,
    handleDeleteAll,
    handleQuantityChange,
    handleRemove,
    handleVariantSwap,
    hasResolvedOnce,
    isLoading,
    isLoadingRef,
    isLoggedIn,
    isMutating,
    isMutatingRef,
    isQtySyncPending,
    selectedSkuIds,
    setCartActionError,
    setCartId,
    syncCart,
    toggleSelectAll,
    toggleSelectItem,
  } = useCartPageSource({ hydrated, pathname });
  const mirrorCartItems = useCartUiStore((s) => s.cartItems);
  const itemsForRender = useMemo(() => {
    if (displayItems.length > 0) return displayItems;
    if ((isMutating || isQtySyncPending || isLoading) && mirrorCartItems.length > 0) return mirrorCartItems;
    return displayItems;
  }, [displayItems, isLoading, isMutating, isQtySyncPending, mirrorCartItems]);
  const {
    clearOrderErrorUnlessPlace,
    form,
    formErrors,
    handleFormChange,
    orderError,
    paymentMethod,
    setForm,
    setFormErrors,
    setOrderError,
    setPaymentMethod,
  } = useCartCheckoutForm();
  const [mobileVoucherOpen, setMobileVoucherOpen] = useState(false);
  const voucherSectionRef = useRef(null);

  const {
    addressBookOpen,
    addressFormDraft,
    addressFormErrors,
    addressModalView,
    closeAddressBook,
    editingAddressId,
    goBackFromAddressForm,
    goBackToCheckoutFromAddress,
    handleAddressFormChange,
    handleSaveAddressForm,
    handleSelectAddress,
    isSavingAddress,
    openAddressBook,
    openAddressForm,
    savedAddresses,
    selectedAddress,
    selectedAddressId,
    useAddressBook,
  } = useCartAddressBook({
    form,
    isDesktopLayout,
    isLoggedIn,
    mobileStep,
    orderError,
    router,
    searchParams,
    setForm,
    setFormErrors,
    setOrderError,
  });

  const selectedItems = useMemo(
    () => itemsForRender.filter((item) => selectedSkuIds.has(item.skuId)),
    [itemsForRender, selectedSkuIds],
  );

  const cartTotalQuantity = useMemo(
    () => sumCartItemQuantities(itemsForRender),
    [itemsForRender],
  );

  const handleCartLimitReached = () => {
    setCartActionError(CART_BULK_ORDER_MESSAGE);
  };

  const {
    appliedVoucher,
    clearAppliedVoucher,
    displayVoucherTickets,
    handleApplyVoucher,
    handleSelectVoucher,
    setVoucherInput,
    voucherError,
    voucherInput,
    vouchersLoading,
  } = useCartVoucher({
    displayItems,
    selectedItemsLength: selectedItems.length,
    selectedSkuIds,
  });

  const subtotal = useMemo(
    () => calcSelectedSubtotal(itemsForRender, selectedSkuIds),
    [itemsForRender, selectedSkuIds],
  );

  const sellingSubtotal = useMemo(
    () => calcSelectedSellingSubtotal(itemsForRender, selectedSkuIds),
    [itemsForRender, selectedSkuIds],
  );

  const savings = useMemo(
    () => calcSelectedSavings(itemsForRender, selectedSkuIds),
    [itemsForRender, selectedSkuIds],
  );

  const merchandiseSubtotal = appliedVoucher ? sellingSubtotal : subtotal;
  const voucherDiscount = appliedVoucher?.discount ?? 0;
  const clientOrderTotal = Math.max(0, merchandiseSubtotal - voucherDiscount);
  const isPlacingRef = useRef(false);

  const {
    canPlaceCheckout,
    checkoutPayloadBase,
    checkoutReviewReady,
    displaySubtotal,
    displayVoucherDiscount,
    orderTotal,
    stockIssueBySkuId,
  } = useCartCheckoutReview({
    appliedVoucher,
    cartId,
    clearOrderErrorUnlessPlace,
    clientOrderTotal,
    displayItems,
    form,
    hasResolvedOnce,
    isDesktopLayout,
    isLoading,
    isLoadingRef,
    isLoggedIn,
    isMutating,
    isMutatingRef,
    isQtySyncPending,
    isPlacingRef,
    merchandiseSubtotal,
    mobileStep,
    selectedItemsLength: selectedItems.length,
    selectedSkuIds,
    setCartId,
    setOrderError,
    voucherDiscount,
  });

  const {
    handlePrimaryAction,
    isPlacing,
  } = useCartPlaceOrder({
    canPlaceCheckout,
    checkoutPayloadBase,
    checkoutReviewReady,
    clearAppliedVoucher,
    form,
    isDesktopLayout,
    isLoggedIn,
    isPlacingRef,
    mobileStep,
    orderTotal,
    paymentMethod,
    router,
    selectedAddressId,
    selectedItemsLength: selectedItems.length,
    setFormErrors,
    setOrderError,
    useAddressBook,
  });

  const scrollToVoucherSection = () => {
    if (!isDesktopLayout && mobileStep === 'checkout') {
      setMobileVoucherOpen(true);
      return;
    }

    if (!isDesktopLayout) {
      setMobileVoucherOpen(true);
    }
    requestAnimationFrame(() => {
      voucherSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const closeMobileVoucherWallet = () => {
    setMobileVoucherOpen(false);
  };

  const goToCartStep = () => {
    setMobileVoucherOpen(false);
    closeAddressBook();
    router.replace('/cart', { scroll: false });
    setOrderError('');
  };

  const stickyFlowStep = isDesktopLayout ? 'checkout' : mobileStep;
  const pageTitle = !isDesktopLayout && mobileStep === 'checkout' ? 'Thanh toán' : 'Giỏ hàng';

  const renderVoucherSection = (options = {}) => {
    const { attachRef = false, hideOnMobileCart = false } = options;

    return (
      <div
        ref={attachRef ? voucherSectionRef : undefined}
        id={attachRef ? 'cart-voucher-section' : undefined}
        className={cn(hideOnMobileCart && !mobileVoucherOpen && 'hidden lg:block')}
      >
        <CartVoucherSection
          code={appliedVoucher?.code ?? voucherInput}
          appliedCode={appliedVoucher?.code ?? null}
          error={voucherError}
          disabled={selectedItems.length === 0}
          isLoggedIn={isLoggedIn}
          vouchers={displayVoucherTickets}
          vouchersLoading={vouchersLoading}
          hasSystemVoucherOnCart={selectedItems.some((item) => item.hasSystemVoucher)}
          onCodeChange={setVoucherInput}
          onApply={handleApplyVoucher}
          onRemove={clearAppliedVoucher}
          onSelectVoucher={handleSelectVoucher}
        />
      </div>
    );
  };

  // Có SP (local hoặc store/badge) → luôn render. Không dùng flag “completing” (Soft Nav giữ state → kẹt).
  if (!hydrated) {
    return <CartPageSkeleton />;
  }

  if (!hasResolvedOnce && isLoading && itemsForRender.length === 0) {
    return <CartPageSkeleton />;
  }

  if (itemsForRender.length === 0) {
    return (
      <main className="min-h-[50vh] bg-brand-gray py-8 lg:py-12">
        <PageContainer className={CART_PAGE_CONTAINER_CLASS}>
          <h1 className={CART_PAGE_TITLE_CLASS}>Giỏ hàng</h1>
          <div className="mt-6">
            <CartEmptyState />
          </div>
        </PageContainer>
      </main>
    );
  }

  return (
    <main className={cn(
      'min-h-[50vh] lg:pt-10',
      !isDesktopLayout && mobileStep === 'checkout' ? 'pt-0' : 'pt-4',
      CART_PAGE_MOBILE_SHELL_CLASS,
      !isDesktopLayout && mobileStep === 'checkout'
        ? CART_CHECKOUT_MOBILE_BOTTOM_PADDING_CLASS
        : CART_PAGE_BOTTOM_PADDING_CLASS,
    )}
    >
      <PageContainer className={CART_PAGE_CONTAINER_CLASS}>
        {!isDesktopLayout && mobileStep === 'checkout' ? (
          <CartCheckoutMobileHeader
            onBack={goToCartStep}
            onClose={goToCartStep}
          />
        ) : null}

        <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
          <div
            className={cn(
              'lg:order-2',
              !isDesktopLayout && mobileStep === 'checkout' && 'hidden',
            )}
          >
            <h1
              className={cn(
                isDesktopLayout
                  ? CART_DESKTOP_CART_TITLE_CLASS
                  : cn(CART_PAGE_TITLE_CLASS, 'mb-4'),
              )}
            >
              {!isDesktopLayout && mobileStep === 'checkout' ? 'Giỏ hàng' : pageTitle}
            </h1>

            <section className={cn(
              CART_LIST_SECTION_CLASS,
              'px-0 lg:px-6',
              isDesktopLayout && CART_DESKTOP_COLUMN_SECTION_OFFSET_CLASS,
            )}>
              <div className={CART_LIST_HEADER_ROW_CLASS}>
                <label className={CART_SELECT_ALL_LABEL_CLASS}>
                  <CartCheckbox
                    checked={allSelected}
                    onChange={toggleSelectAll}
                    disabled={isMutating || itemsForRender.length === 0}
                  />
                  Tất cả sản phẩm
                </label>
                <button
                  type="button"
                  onClick={handleDeleteAll}
                  disabled={isMutating || itemsForRender.length === 0}
                  className={CART_DELETE_ALL_BTN_CLASS}
                >
                  Xóa tất cả
                </button>
              </div>

              {cartActionError ? (
                <p className="mb-3 text-sm text-rose-500" role="alert">
                  {cartActionError}
                </p>
              ) : null}

              <div>
                {itemsForRender.map((item, index) => (
                  <CartItemRow
                    key={`${item.productId}-${index}`}
                    item={item}
                    selected={selectedSkuIds.has(item.skuId)}
                    disabled={isMutating}
                    stockIssueMessage={
                      selectedSkuIds.has(item.skuId)
                        ? (stockIssueBySkuId[item.skuId] ?? '')
                        : ''
                    }
                    onToggleSelect={() => toggleSelectItem(item.skuId)}
                    onQuantityChange={(qty) => handleQuantityChange(item, qty)}
                    onRemove={() => handleRemove(item)}
                    onVariantSwap={(newSkuId, variantLabel) => (
                      handleVariantSwap(item, newSkuId, variantLabel)
                    )}
                    cartTotalQuantity={cartTotalQuantity}
                    onCartLimitReached={handleCartLimitReached}
                  />
                ))}
              </div>
            </section>

            {isDesktopLayout ? renderVoucherSection({ attachRef: true }) : null}

            <CartSummaryPanel
              subtotal={displaySubtotal}
              savings={appliedVoucher ? 0 : savings}
              voucherDiscount={displayVoucherDiscount}
            />
          </div>

          <div
            className={cn(
              !isDesktopLayout ? 'mt-0' : 'mt-4 lg:order-1 lg:mt-0',
              !isDesktopLayout && mobileStep === 'cart' && 'hidden',
            )}
          >
            <CartShippingSection
              form={form}
              errors={formErrors}
              onChange={handleFormChange}
              addressBookMode={useAddressBook}
              selectedAddress={selectedAddress}
              onOpenAddressBook={openAddressBook}
            />

            <CartCheckoutOptionsSection
              alternateRecipient={form.alternateRecipient}
              onChange={handleFormChange}
            />

            <CartPaymentSection paymentMethod={paymentMethod} onChange={setPaymentMethod} />

            {!isDesktopLayout ? (
              <>
                <CartSummaryPanel
                  subtotal={displaySubtotal}
                  savings={appliedVoucher ? 0 : savings}
                  voucherDiscount={displayVoucherDiscount}
                  appliedVoucherCode={appliedVoucher?.code ?? null}
                  onVoucherClick={scrollToVoucherSection}
                />
                <CartOrderDetailsSection items={selectedItems} />
              </>
            ) : null}

            {formErrors._root ? (
              <p className="mt-3 text-sm text-rose-500" role="alert">
                {formErrors._root}
              </p>
            ) : null}
          </div>
        </div>
      </PageContainer>

      {mobileStep !== 'addresses' && mobileStep !== 'address-form' ? (
        <CartStickyBar
          total={orderTotal}
          savings={savings + displayVoucherDiscount}
          voucherDiscount={displayVoucherDiscount}
          appliedVoucherCode={appliedVoucher?.code ?? null}
          paymentMethod={paymentMethod}
          isLoggedIn={isLoggedIn}
          isPending={isPlacing}
          selectedCount={selectedItems.length}
          flowStep={stickyFlowStep}
          isDesktopLayout={isDesktopLayout}
          canPlaceCheckout={canPlaceCheckout}
          checkoutReviewReady={checkoutReviewReady}
          onPrimaryAction={handlePrimaryAction}
          onVoucherClick={scrollToVoucherSection}
        />
      ) : null}

      {isDesktopLayout && useAddressBook ? (
        <CartAddressBookModal
          isOpen={addressBookOpen}
          view={addressModalView}
          addresses={savedAddresses}
          selectedId={selectedAddressId}
          formTitle={editingAddressId ? 'Sửa địa chỉ' : 'Thêm địa chỉ mới'}
          form={addressFormDraft}
          formErrors={addressFormErrors}
          formPending={isSavingAddress}
          onClose={closeAddressBook}
          onSelect={handleSelectAddress}
          onEdit={openAddressForm}
          onAddNew={() => openAddressForm(null)}
          onFormChange={handleAddressFormChange}
          onFormSave={handleSaveAddressForm}
          onFormBack={goBackFromAddressForm}
        />
      ) : null}

      {!isDesktopLayout ? (
        <>
          <CartAddressBookMobilePage
            isOpen={mobileStep === 'addresses'}
            addresses={savedAddresses}
            selectedId={selectedAddressId}
            onBack={goBackToCheckoutFromAddress}
            onSelect={handleSelectAddress}
            onEdit={openAddressForm}
            onAddNew={() => openAddressForm(null)}
          />
          <CartAddressFormMobilePage
            isOpen={mobileStep === 'address-form'}
            title={editingAddressId ? 'Sửa địa chỉ' : 'Thêm địa chỉ mới'}
            form={addressFormDraft}
            errors={addressFormErrors}
            isPending={isSavingAddress}
            onBack={goBackFromAddressForm}
            onChange={handleAddressFormChange}
            onSave={handleSaveAddressForm}
          />
        </>
      ) : null}

      {!isDesktopLayout && mobileStep === 'checkout' ? (
        <CartVoucherWalletPanel
          isOpen={mobileStep === 'checkout' && mobileVoucherOpen}
          code={appliedVoucher?.code ?? voucherInput}
          appliedCode={appliedVoucher?.code ?? null}
          error={voucherError}
          disabled={selectedItems.length === 0}
          vouchers={displayVoucherTickets}
          vouchersLoading={vouchersLoading}
          subtotal={merchandiseSubtotal}
          voucherDiscount={displayVoucherDiscount}
          onCodeChange={setVoucherInput}
          onApply={handleApplyVoucher}
          onRemove={clearAppliedVoucher}
          onSelectVoucher={handleSelectVoucher}
          onClose={closeMobileVoucherWallet}
          onContinue={closeMobileVoucherWallet}
        />
      ) : null}
    </main>
  );
}
