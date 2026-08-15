import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Gộp class names với Tailwind merge — tránh conflict class trùng nhau.
 * @param {...import('clsx').ClassValue} inputs
 * @returns {string}
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
