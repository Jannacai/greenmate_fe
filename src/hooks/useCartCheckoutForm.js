'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const CHECKOUT_FORM_KEY = 'greenmate_checkout_form';

/** @typedef {'client' | 'review' | 'place'} CheckoutOrderErrorSource */

function readSessionJson(key) {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const INITIAL_FORM = {
  salutation: 'anh',
  fullName: '',
  phone: '',
  email: '',
  address: '',
  province: '',
  note: '',
  agreePolicy: false,
  alternateRecipient: false,
};

function readCheckoutFormState() {
  if (typeof window === 'undefined') return INITIAL_FORM;
  const savedForm = readSessionJson(CHECKOUT_FORM_KEY);
  if (savedForm && typeof savedForm === 'object') {
    return { ...INITIAL_FORM, ...savedForm };
  }
  return INITIAL_FORM;
}

export function useCartCheckoutForm() {
  const [form, setForm] = useState(readCheckoutFormState);
  const [formErrors, setFormErrors] = useState({});
  const [orderError, setOrderErrorState] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  /** @type {import('react').MutableRefObject<CheckoutOrderErrorSource | null>} */
  const orderErrorSourceRef = useRef(null);

  /**
   * @param {string} message
   * @param {CheckoutOrderErrorSource} [source]
   */
  const setOrderError = useCallback((message, source = 'client') => {
    const next = typeof message === 'string' ? message.trim() : '';
    setOrderErrorState(next);
    orderErrorSourceRef.current = next ? source : null;
  }, []);

  /** Review thành công không được xóa lỗi place-order (stock/busy). */
  const clearOrderErrorUnlessPlace = useCallback(() => {
    if (orderErrorSourceRef.current === 'place') return;
    setOrderErrorState('');
    orderErrorSourceRef.current = null;
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(CHECKOUT_FORM_KEY, JSON.stringify(form));
    } catch {
      // ignore
    }
  }, [form]);

  const handleFormChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (orderError && orderErrorSourceRef.current === 'client') {
      setOrderError('');
    }
  };

  return {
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
  };
}
