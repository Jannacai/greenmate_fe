'use client';

import { useCallback, useState, useTransition } from 'react';
import { handleActionAuthResponse } from '@/lib/auth/navigateSessionClear';
import AccountAddressList from '@/components/account/AccountAddressList';
import CartShippingFormFields from '@/components/cart/CartShippingFormFields';
import {
  createUserAddressAction,
  deleteUserAddressAction,
  setDefaultUserAddressAction,
  updateUserAddressAction,
} from '@/lib/actions/address';
import { cartShippingSchema } from '@/lib/cart/cartPageUtils';
import { mapAddressToCheckoutForm } from '@/lib/mappers/address';
import {
  ACCOUNT_ADDRESS_ADD_BTN_CLASS,
  ACCOUNT_SECTION_HEADER_ROW_CLASS,
  ACCOUNT_SECTION_TITLE_CLASS,
  CART_ADDRESS_BOOK_CONFIRM_BTN_CLASS,
} from '@/lib/shared/breakpoints';
import { cn } from '@/lib/utils';

const EMPTY_ADDRESS_FORM = {
  salutation: 'anh',
  fullName: '',
  phone: '',
  email: '',
  address: '',
  province: '',
  isDefault: false,
};

const addressFieldsSchema = cartShippingSchema.omit({ agreePolicy: true, note: true });

/**
 * Sổ địa chỉ tài khoản — list + form inline trong panel.
 *
 * @param {{
 *   initialAddresses: import('@/lib/mappers/address').UserAddressItem[];
 *   defaultEmail?: string;
 * }} props
 */
export default function AccountAddressBook({ initialAddresses, defaultEmail = '' }) {
  const [addresses, setAddresses] = useState(initialAddresses);
  const [view, setView] = useState('list');
  const [formDraft, setFormDraft] = useState(EMPTY_ADDRESS_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [pendingId, setPendingId] = useState(null);
  const [rootMessage, setRootMessage] = useState('');
  const [isSaving, startSave] = useTransition();

  const formTitle = editingId ? 'Sửa địa chỉ' : 'Thêm địa chỉ mới';
  const showDefaultToggle = addresses.length === 0 || !editingId || !addresses.find((item) => item.id === editingId)?.isDefault;

  const openAddForm = useCallback(() => {
    setFormErrors({});
    setRootMessage('');
    setEditingId(null);
    setFormDraft({
      ...EMPTY_ADDRESS_FORM,
      email: defaultEmail,
      isDefault: addresses.length === 0,
    });
    setView('form');
  }, [addresses.length, defaultEmail]);

  const openEditForm = useCallback((id) => {
    const address = addresses.find((item) => item.id === id);
    if (!address) return;

    setFormErrors({});
    setRootMessage('');
    setEditingId(id);
    setFormDraft({
      ...mapAddressToCheckoutForm(address),
      isDefault: address.isDefault,
    });
    setView('form');
  }, [addresses]);

  const goBackToList = useCallback(() => {
    setFormErrors({});
    setEditingId(null);
    setView('list');
  }, []);

  const handleFormChange = useCallback((field, value) => {
    setFormDraft((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }, [formErrors]);

  const handleSave = useCallback(() => {
    const parsed = addressFieldsSchema.safeParse(formDraft);
    if (!parsed.success) {
      const fieldErrors = {};
      parsed.error.issues.forEach((issue) => {
        const key = issue.path[0];
        if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
      });
      setFormErrors(fieldErrors);
      return;
    }

    startSave(async () => {
      const payload = {
        ...parsed.data,
        isDefault: Boolean(formDraft.isDefault),
      };

      const wasEdit = Boolean(editingId);
      const result = editingId
        ? await updateUserAddressAction(editingId, payload)
        : await createUserAddressAction(payload);

      if (handleActionAuthResponse(result)) return;

      if (result.error) {
        setFormErrors({ _root: result.error });
        return;
      }

      if (result.item) {
        setAddresses((prev) => {
          const next = editingId
            ? prev.map((item) => (item.id === editingId ? result.item : item))
            : [...prev, result.item];

          if (result.item.isDefault) {
            return next.map((item) => ({
              ...item,
              isDefault: item.id === result.item.id,
            }));
          }
          return next;
        });
      }

      setFormErrors({});
      setEditingId(null);
      setView('list');
      setRootMessage(wasEdit ? 'Đã cập nhật địa chỉ' : 'Đã thêm địa chỉ mới');
    });
  }, [editingId, formDraft]);

  const handleSetDefault = useCallback((id) => {
    setRootMessage('');
    setPendingId(id);

    startSave(async () => {
      const result = await setDefaultUserAddressAction(id);
      setPendingId(null);

      if (handleActionAuthResponse(result)) return;

      if (result.error) {
        setRootMessage(result.error);
        return;
      }

      if (result.item) {
        setAddresses((prev) =>
          prev.map((item) => ({
            ...item,
            isDefault: item.id === result.item.id,
          })),
        );
      }
      setRootMessage('Đã đặt địa chỉ mặc định');
    });
  }, []);

  const handleDelete = useCallback((id) => {
    const address = addresses.find((item) => item.id === id);
    if (!address) return;

    const confirmed = window.confirm(
      `Xóa địa chỉ của ${address.fullName}? Hành động này không thể hoàn tác.`,
    );
    if (!confirmed) return;

    setRootMessage('');
    setPendingId(id);

    startSave(async () => {
      const result = await deleteUserAddressAction(id);
      setPendingId(null);

      if (handleActionAuthResponse(result)) return;

      if (result.error) {
        setRootMessage(result.error);
        return;
      }

      setAddresses((prev) => prev.filter((item) => item.id !== id));
      setRootMessage('Đã xóa địa chỉ');
    });
  }, [addresses]);

  if (view === 'form') {
    return (
      <section aria-label={formTitle}>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goBackToList}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100"
            aria-label="Quay lại danh sách"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <h2 className={ACCOUNT_SECTION_TITLE_CLASS}>{formTitle}</h2>
        </div>

        <div className="mt-6">
          {formErrors._root ? (
            <p className="mb-3 text-sm text-rose-500" role="alert">{formErrors._root}</p>
          ) : null}
          <CartShippingFormFields
            form={formDraft}
            errors={formErrors}
            onChange={handleFormChange}
            showDefaultToggle={showDefaultToggle}
            isDefault={Boolean(formDraft.isDefault)}
            showNote={false}
          />
        </div>

        <div className="mt-8">
          <button
            type="button"
            disabled={isSaving}
            onClick={handleSave}
            className={cn(CART_ADDRESS_BOOK_CONFIRM_BTN_CLASS, 'max-w-md')}
          >
            {isSaving ? 'Đang lưu…' : 'Hoàn thành'}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="account-address-heading">
      <div className={ACCOUNT_SECTION_HEADER_ROW_CLASS}>
        <h2 id="account-address-heading" className={ACCOUNT_SECTION_TITLE_CLASS}>
          Sổ địa chỉ
        </h2>
        <button type="button" onClick={openAddForm} className={ACCOUNT_ADDRESS_ADD_BTN_CLASS}>
          <span className="text-lg leading-none" aria-hidden="true">+</span>
          Thêm địa chỉ mới
        </button>
      </div>

      {rootMessage ? (
        <p className="mt-4 text-sm font-medium text-brand-primary" role="status">
          {rootMessage}
        </p>
      ) : null}

      <div className="mt-6">
        <AccountAddressList
          addresses={addresses}
          pendingId={pendingId}
          onEdit={openEditForm}
          onSetDefault={handleSetDefault}
          onDelete={handleDelete}
        />
      </div>
    </section>
  );
}
