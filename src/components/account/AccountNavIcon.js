/**
 * Icon menu tài khoản — sidebar desktop + mobile hub.
 *
 * @param {{ type: string, active?: boolean, size?: 'sm' | 'md' | 'lg' }} props
 */
export default function AccountNavIcon({ type, active = false, size = 'sm' }) {
  const iconPx = size === 'lg' ? 26 : size === 'md' ? 18 : 14;
  const glyph = (() => {
    switch (type) {
      case 'gift':
        return (
          <path
            fill="currentColor"
            d="M10 6V5a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v1h2v2h-1v7H9V8H8V6h2zm2-1a1 1 0 0 0-1 1v1h2V6a1 1 0 0 0-1-1zM5 8h14v1H5V8z"
          />
        );
      case 'orders':
        return (
          <path
            fill="currentColor"
            d="M7 4h10l1 3H6l1-3zm-1 5h12l-1 9H8L7 9zm3 2v5h2v-5h-2zm4 0v5h2v-5h-2z"
          />
        );
      case 'coin':
        return (
          <path
            fill="currentColor"
            d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 2a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm-.5 3v2.2H9v2h2.5V15h2v-2.8H16v-2h-2.5V8h-2z"
          />
        );
      case 'voucher':
        return (
          <path
            fill="currentColor"
            d="M5 6h14a1 1 0 0 1 1 1v2.1a2 2 0 0 0 0 3.8V15a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-2.1a2 2 0 0 0 0-3.8V7a1 1 0 0 1 1-1zm1 2v1.3a4 4 0 0 1 0 5.4V16h12v-1.3a4 4 0 0 1 0-5.4V8H6z"
          />
        );
      case 'address':
        return (
          <path
            fill="currentColor"
            d="M12 4a5 5 0 0 0-5 5c0 3.5 5 9 5 9s5-5.5 5-9a5 5 0 0 0-5-5zm0 2.5A2.5 2.5 0 1 1 9.5 9 2.5 2.5 0 0 1 12 6.5z"
          />
        );
      case 'review':
        return (
          <path
            fill="currentColor"
            d="M6 5h12v2H6V5zm0 4h8v2H6V9zm0 4h10v2H6v-2zm-1 6l2-2h13V7H5v12z"
          />
        );
      case 'help':
        return (
          <path
            fill="currentColor"
            d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm.8 13.2H11v-1.6h1.8v1.6zM12 8.2a2.6 2.6 0 0 0-2.4 1.6h1.8c.1-.4.5-.7 1-.7.6 0 1 .4 1 1 0 .8-1.2 1-1.2 2.4V14h1.8v-.2c0-1.4 1.4-1.6 1.4-3.1 0-1.5-1.2-2.5-3.4-2.5z"
          />
        );
      case 'logout':
        return (
          <path
            fill="currentColor"
            d="M10 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-8v-2h8V5h-8V3zm-1.4 5.3L5.6 11H16v2H5.6l2.9 2.7-1.4 1.4L2 12l5.2-5.3 1.4 1.4z"
          />
        );
      case 'user':
      default:
        return (
          <path
            fill="currentColor"
            d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm0 2c-3.3 0-6 1.6-6 3.6V20h12v-2.4C18 15.6 15.3 14 12 14z"
          />
        );
    }
  })();

  return (
    <span
      className={active ? 'text-inherit' : 'text-inherit'}
      aria-hidden="true"
    >
      <svg width={iconPx} height={iconPx} viewBox="0 0 24 24" aria-hidden="true">
        {glyph}
      </svg>
    </span>
  );
}

function IconArrowRight({ className }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

export { IconArrowRight };
