'use client';

import { useCallback, useEffect, useState, useTransition } from 'react';
import { handleActionAuthResponse } from '@/lib/auth/navigateSessionClear';
import {
  createUserAddressAction,
  fetchDefaultAddressAction,
  getCheckoutContactDefaultsAction,
  listUserAddressesAction,
  updateUserAddressAction,
} from '@/lib/actions/address';
import { cartShippingSchema } from '@/lib/cart/cartPageUtils';
import { mapAddressToCheckoutForm } from '@/lib/mappers/address';

const EMPTY_ADDRESS_FORM = {
  salutation: 'anh',
  fullName: '',
  phone: '',
  email: '',
  address: '',
  province: '',
  isDefault: false,
};

const addressFieldsSchema = cartShippingSchema.omit({ agreePolicy: true });

/**
 * Sổ địa chỉ checkout — desktop modal + mobile pages.
 *
 * @param {{
 *   form: object,
 *   isDesktopLayout: boolean,
 *   isLoggedIn: boolean,
 *   mobileStep: string,
 *   orderError: string,
 *   router: import('next/navigation').AppRouterInstance,
 *   searchParams: URLSearchParams,
 *   setForm: import('react').Dispatch<import('react').SetStateAction<object>>,
 *   setFormErrors: import('react').Dispatch<import('react').SetStateAction<object>>,
 *   setOrderError: import('react').Dispatch<import('react').SetStateAction<string>>,
 * }} params
 */
export function useCartAddressBook({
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
}) {
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [addressBookOpen, setAddressBookOpen] = useState(false);
  const [addressModalView, setAddressModalView] = useState('list');
  const [addressFormDraft, setAddressFormDraft] = useState(EMPTY_ADDRESS_FORM);
  const [addressFormErrors, setAddressFormErrors] = useState({});
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [isSavingAddress, startSaveAddress] = useTransition();
  const [prevLoggedInForAddress, setPrevLoggedInForAddress] = useState(false);
  const [syncedMobileAddressFormKey, setSyncedMobileAddressFormKey] = useState(null);

  if (isLoggedIn !== prevLoggedInForAddress) {
    setPrevLoggedInForAddress(isLoggedIn);
    if (!isLoggedIn) {
      setSavedAddresses([]);
      setSelectedAddressId(null);
    }
  }

  const mobileAddressFormKey = mobileStep === 'address-form' && !isDesktopLayout
    ? `${searchParams.get('addressId') ?? ''}|${savedAddresses.map((item) => item.id).join(',')}|${form.email}`
    : null;

  if (mobileAddressFormKey && mobileAddressFormKey !== syncedMobileAddressFormKey) {
    setSyncedMobileAddressFormKey(mobileAddressFormKey);
    const paramId = searchParams.get('addressId');
    if (paramId) {
      const address = savedAddresses.find((item) => item.id === paramId);
      if (address) {
        setAddressFormDraft({
          ...mapAddressToCheckoutForm(address),
          isDefault: address.isDefault,
        });
        setEditingAddressId(paramId);
      }
    } else {
      setAddressFormDraft({
        ...EMPTY_ADDRESS_FORM,
        email: form.email || '',
        isDefault: savedAddresses.length === 0,
      });
      setEditingAddressId(null);
    }
  }

  useEffect(() => {
    if (mobileStep !== 'addresses' && mobileStep !== 'address-form') return;
    if (!isLoggedIn) {
      router.replace('/cart?step=checkout', { scroll: false });
      return;
    }
    if (mobileStep === 'addresses' && savedAddresses.length === 0) {
      router.replace('/cart?step=checkout', { scroll: false });
    }
  }, [mobileStep, isLoggedIn, savedAddresses.length, router]);

  useEffect(() => {
    if (!isLoggedIn) return undefined;

    let cancelled = false;

    getCheckoutContactDefaultsAction().then((result) => {
      if (cancelled) return;
      if (handleActionAuthResponse(result)) return;
      const contact = result.contact ?? {};
      setForm((prev) => ({
        ...prev,
        email: prev.email?.trim() || contact.email || '',
        fullName: prev.fullName?.trim() || contact.fullName || prev.fullName,
        phone: prev.phone?.trim() || contact.phone || prev.phone,
      }));
    });

    listUserAddressesAction().then((result) => {
      if (cancelled) return;
      if (handleActionAuthResponse(result)) return;

      const items = result.items ?? [];
      if (items.length === 0) {
        fetchDefaultAddressAction().then((fallback) => {
          if (cancelled) return;
          if (handleActionAuthResponse(fallback)) return;
          if (!fallback?.form) return;
          setForm((prev) => {
            const hasManualInput = Boolean(
              prev.fullName?.trim()
              || prev.address?.trim()
              || prev.phone?.trim(),
            );
            if (hasManualInput) return prev;
            return {
              ...prev,
              ...fallback.form,
              email: fallback.form?.email || prev.email,
            };
          });
        });
        return;
      }

      setSavedAddresses(items);

      const preferred = items.find((item) => item.isDefault) ?? items[0];
      setSelectedAddressId(preferred.id);

      setForm((prev) => {
        const hasManualInput = Boolean(
          prev.fullName?.trim()
          || prev.address?.trim()
          || prev.phone?.trim(),
        );
        if (hasManualInput) return prev;

        const mapped = mapAddressToCheckoutForm(preferred);
        return {
          ...prev,
          ...mapped,
          email: mapped.email || prev.email,
          note: prev.note,
        };
      });
    });

    return () => {
      cancelled = true;
    };
  }, [isLoggedIn, setForm]);

  const selectedAddress = savedAddresses.find((item) => item.id === selectedAddressId) ?? null;
  const useAddressBook = isLoggedIn && savedAddresses.length > 0;

  const goBackToCheckoutFromAddress = useCallback(() => {
    setAddressBookOpen(false);
    setAddressModalView('list');
    setEditingAddressId(null);
    router.replace('/cart?step=checkout', { scroll: false });
  }, [router]);

  const refreshAddresses = useCallback(async () => {
    const result = await listUserAddressesAction();
    if (handleActionAuthResponse(result)) return [];
    if (result.items) {
      setSavedAddresses(result.items);
      return result.items;
    }
    return [];
  }, []);

  const applySelectedAddress = useCallback((addressId) => {
    const address = savedAddresses.find((item) => item.id === addressId);
    if (!address) return;

    setSelectedAddressId(addressId);
    setForm((prev) => {
      const mapped = mapAddressToCheckoutForm(address);
      return {
        ...prev,
        ...mapped,
        email: mapped.email || prev.email,
        note: prev.note,
      };
    });
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next.fullName;
      delete next.phone;
      delete next.email;
      delete next.address;
      delete next.province;
      return next;
    });
    if (orderError) setOrderError('');
  }, [orderError, savedAddresses, setForm, setFormErrors, setOrderError]);

  const openAddressBook = useCallback(() => {
    if (isDesktopLayout) {
      setAddressModalView('list');
      setAddressBookOpen(true);
      return;
    }
    router.replace('/cart?step=addresses', { scroll: false });
  }, [isDesktopLayout, router]);

  const openAddressForm = useCallback((addressId = null) => {
    setAddressFormErrors({});

    if (addressId) {
      const address = savedAddresses.find((item) => item.id === addressId);
      if (!address) return;
      setAddressFormDraft({
        ...mapAddressToCheckoutForm(address),
        isDefault: address.isDefault,
      });
      setEditingAddressId(addressId);
    } else {
      setAddressFormDraft({
        ...EMPTY_ADDRESS_FORM,
        email: form.email || '',
        isDefault: savedAddresses.length === 0,
      });
      setEditingAddressId(null);
    }

    if (isDesktopLayout) {
      setAddressModalView('form');
      setAddressBookOpen(true);
      return;
    }

    router.replace(
      addressId
        ? `/cart?step=address-form&addressId=${encodeURIComponent(addressId)}`
        : '/cart?step=address-form',
      { scroll: false },
    );
  }, [form.email, isDesktopLayout, router, savedAddresses]);

  const goBackFromAddressForm = useCallback(() => {
    setAddressFormErrors({});
    setEditingAddressId(null);
    if (isDesktopLayout) {
      setAddressModalView('list');
      return;
    }
    router.replace('/cart?step=addresses', { scroll: false });
  }, [isDesktopLayout, router]);

  const handleAddressFormChange = useCallback((field, value) => {
    setAddressFormDraft((prev) => ({ ...prev, [field]: value }));
    if (addressFormErrors[field]) {
      setAddressFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }, [addressFormErrors]);

  const handleSaveAddressForm = useCallback(() => {
    const parsed = addressFieldsSchema.safeParse(addressFormDraft);
    if (!parsed.success) {
      const fieldErrors = {};
      parsed.error.issues.forEach((issue) => {
        const key = issue.path[0];
        if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
      });
      setAddressFormErrors(fieldErrors);
      return;
    }

    startSaveAddress(async () => {
      const payload = {
        ...parsed.data,
        isDefault: Boolean(addressFormDraft.isDefault),
      };

      const result = editingAddressId
        ? await updateUserAddressAction(editingAddressId, payload)
        : await createUserAddressAction(payload);

      if (handleActionAuthResponse(result)) return;

      if (result.error) {
        setAddressFormErrors({ _root: result.error });
        return;
      }

      const items = await refreshAddresses();
      const savedItem = result.item
        ?? items.find((item) => item.id === editingAddressId)
        ?? items.find((item) => item.isDefault)
        ?? items[0];

      if (savedItem) {
        applySelectedAddress(savedItem.id);
      }

      setAddressFormErrors({});
      setEditingAddressId(null);

      if (isDesktopLayout) {
        setAddressModalView('list');
        return;
      }

      router.replace('/cart?step=addresses', { scroll: false });
    });
  }, [
    addressFormDraft,
    applySelectedAddress,
    editingAddressId,
    isDesktopLayout,
    refreshAddresses,
    router,
  ]);

  const handleSelectAddress = useCallback((addressId) => {
    applySelectedAddress(addressId);
    setAddressBookOpen(false);
    setAddressModalView('list');
    if (!isDesktopLayout) {
      goBackToCheckoutFromAddress();
    }
  }, [applySelectedAddress, goBackToCheckoutFromAddress, isDesktopLayout]);

  const closeAddressBook = useCallback(() => {
    setAddressBookOpen(false);
    setAddressModalView('list');
    setEditingAddressId(null);
  }, []);

  return {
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
  };
}
