'use client';

import { cn } from '@/lib/utils';

/** Input pill — label nổi lên mép trên khi focus hoặc có giá trị (Coolmate). */
const AUTH_FLOATING_INPUT_CLASS = cn(
  'peer box-border w-full min-w-0 max-w-full rounded-full border border-gray-300 bg-white',
  'px-4 pb-2.5 pt-4 text-sm text-brand-dark caret-brand-dark',
  'outline-none transition-[border-color] duration-150',
  'focus:border-brand-dark focus:ring-0',
  'lg:pb-2 lg:pt-3.5',
);

const AUTH_FLOATING_LABEL_CLASS = cn(
  'pointer-events-none absolute left-4 top-1/2 z-[1] max-w-[calc(100%-2rem)] -translate-y-1/2 truncate',
  'text-sm text-gray-400 transition-all duration-150 ease-out',
  'peer-focus:top-0 peer-focus:left-3 peer-focus:-translate-y-1/2 peer-focus:scale-[0.857]',
  'peer-focus:bg-white peer-focus:px-1 peer-focus:text-brand-dark',
  'peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:left-3',
  'peer-[:not(:placeholder-shown)]:-translate-y-1/2 peer-[:not(:placeholder-shown)]:scale-[0.857]',
  'peer-[:not(:placeholder-shown)]:bg-white peer-[:not(:placeholder-shown)]:px-1',
  'peer-[:not(:placeholder-shown)]:text-brand-dark',
);

/**
 * Ô nhập auth kiểu Coolmate — label trên mép border khi active/có nội dung.
 *
 * @param {{
 *   id: string,
 *   name: string,
 *   label: string,
 *   type?: string,
 *   error?: string,
 *   trailing?: React.ReactNode,
 *   wrapperClassName?: string,
 *   inputClassName?: string,
 * } & React.InputHTMLAttributes<HTMLInputElement>} props
 */
export function AuthFloatingField({
  id,
  name,
  label,
  type = 'text',
  error,
  trailing,
  wrapperClassName,
  inputClassName,
  ...rest
}) {
  return (
    <div className={wrapperClassName}>
      <div className="relative min-w-0">
        <input
          id={id}
          name={name}
          type={type}
          placeholder=" "
          className={cn(AUTH_FLOATING_INPUT_CLASS, trailing && 'pr-12', inputClassName)}
          {...rest}
        />
        <label htmlFor={id} className={AUTH_FLOATING_LABEL_CLASS}>
          {label}
        </label>
        {trailing}
      </div>
      {error ? (
        <p className="mt-1 px-1 text-xs text-rose-500">{error}</p>
      ) : null}
    </div>
  );
}
