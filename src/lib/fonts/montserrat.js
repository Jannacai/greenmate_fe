import localFont from 'next/font/local';

/**
 * Montserrat subset (Regular 400 · Medium 500 · Bold 700) — file trong `public/fonts/`.
 * Dùng next/font/local để preload + font-display: swap (§VI-C .cursorrules).
 */
export const montserrat = localFont({
  src: [
    {
      path: '../../../public/fonts/subset-Montserrat-Regular.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../../public/fonts/subset-Montserrat-Medium.woff2',
      weight: '500',
      style: 'normal',
    },
    {
      path: '../../../public/fonts/subset-Montserrat-Bold.woff2',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-montserrat',
  display: 'swap',
  fallback: ['Arial', 'Helvetica', 'sans-serif'],
});
