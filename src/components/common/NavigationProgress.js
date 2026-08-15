'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { NAVIGATION_PROGRESS_BAR_CLASS } from '@/lib/shared/breakpoints';

const TRICKLE_MS = 350;
const HIDE_MS = 220;
const POLL_MS = 40;
const MAX_VISIBLE_MS = 8000;

/** @returns {string} pathname + search hiện tại */
function readCurrentPath() {
  if (typeof window === 'undefined') return '';
  return `${window.location.pathname}${window.location.search}`;
}

/**
 * Thanh loading trên cùng viewport — kiểu YouTube / Coolmate.
 * Hoàn tất khi URL trình duyệt đổi (nhanh), không chờ usePathname + RSC stream xong.
 */
export default function NavigationProgress() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const trickleRef = useRef(null);
  const hideRef = useRef(null);
  const pollRef = useRef(null);
  const maxVisibleRef = useRef(null);
  const prevPathRef = useRef(pathname);
  const pendingPathRef = useRef(null);

  const clearTimers = useCallback(() => {
    if (trickleRef.current) {
      clearInterval(trickleRef.current);
      trickleRef.current = null;
    }
    if (hideRef.current) {
      clearTimeout(hideRef.current);
      hideRef.current = null;
    }
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
    if (maxVisibleRef.current) {
      clearTimeout(maxVisibleRef.current);
      maxVisibleRef.current = null;
    }
  }, []);

  const complete = useCallback(() => {
    clearTimers();
    pendingPathRef.current = null;
    setProgress(100);
    hideRef.current = setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, HIDE_MS);
  }, [clearTimers]);

  const tryCompleteNavigation = useCallback(() => {
    const current = readCurrentPath();
    const pending = pendingPathRef.current;

    if (pending && current === pending) {
      prevPathRef.current = current;
      complete();
      return true;
    }

    if (!pending && prevPathRef.current !== current) {
      prevPathRef.current = current;
      complete();
      return true;
    }

    return false;
  }, [complete]);

  const startPoll = useCallback(() => {
    if (pollRef.current) return;
    pollRef.current = setInterval(() => {
      tryCompleteNavigation();
    }, POLL_MS);
  }, [tryCompleteNavigation]);

  const start = useCallback((targetPath = null) => {
    clearTimers();
    if (targetPath) {
      pendingPathRef.current = targetPath;
    }
    setVisible(true);
    setProgress((current) => (current > 0 && current < 100 ? current : 12));

    trickleRef.current = setInterval(() => {
      setProgress((current) => {
        if (current >= 92) return current;
        return Math.min(current + Math.random() * 8 + 2, 92);
      });
    }, TRICKLE_MS);

    startPoll();

    maxVisibleRef.current = setTimeout(() => {
      complete();
    }, MAX_VISIBLE_MS);

    requestAnimationFrame(() => {
      tryCompleteNavigation();
    });
  }, [clearTimers, complete, startPoll, tryCompleteNavigation]);

  useEffect(() => {
    const handleClick = (event) => {
      const anchor = event.target.closest('a');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#') || anchor.target === '_blank') return;

      try {
        const url = new URL(href, window.location.href);
        if (url.origin !== window.location.origin) return;

        const nextPath = `${url.pathname}${url.search}`;
        const currentPath = readCurrentPath();
        if (nextPath === currentPath) return;

        start(nextPath);
      } catch {
        // ignore malformed href
      }
    };

    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, [start]);

  useEffect(() => {
    const handlePopState = () => {
      const current = readCurrentPath();
      prevPathRef.current = current;
      pendingPathRef.current = null;

      if (visible || progress > 0) {
        complete();
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [complete, progress, visible]);

  useEffect(() => {
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;
    pendingPathRef.current = null;
    if (visible || progress > 0) {
      complete();
    }
  }, [pathname, visible, progress, complete]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  return (
    <div
      role="progressbar"
      aria-hidden={!visible}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress)}
      className={cn(
        'pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px]',
        'transition-opacity duration-200',
        visible ? 'opacity-100' : 'opacity-0',
      )}
    >
      <div
        className={NAVIGATION_PROGRESS_BAR_CLASS}
        style={{ transform: `scaleX(${progress / 100})` }}
      />
    </div>
  );
}
