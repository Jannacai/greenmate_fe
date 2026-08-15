'use client';

/**
 * Tuỳ chọn checkout mobile — Coolmate (UI, chưa nối API).
 *
 * @param {{
 *   alternateRecipient: boolean;
 *   onChange: (field: string, value: boolean) => void;
 * }} props
 */
export default function CartCheckoutOptionsSection({ alternateRecipient, onChange }) {
  return (
    <section className="mt-4 space-y-3 border-t border-gray-200 pt-4 lg:hidden">
      <label className="flex cursor-pointer items-start gap-2 text-sm text-gray-600">
        <input
          type="checkbox"
          checked={alternateRecipient}
          onChange={(e) => onChange('alternateRecipient', e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-gray-300 text-brand-primary focus:ring-brand-primary/50"
        />
        <span>Gọi người khác nhận hàng (nếu có)</span>
      </label>
    </section>
  );
}
