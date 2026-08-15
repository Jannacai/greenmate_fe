'use client';

import { useState, useEffect, useRef } from 'react';

/**
 * Singleton scroll tracker — chỉ 1 listener + 1 RAF cho toàn trang.
 * SSR/hydration: state luôn bắt đầu false — sync scroll thật sau mount.
 */

/** @type {{ scrolled: boolean, scrollDir: 'up' | 'down' | null }} */
const INITIAL_SCROLL_STATE = { scrolled: false, scrollDir: null };

/** @type {Set<(state: typeof INITIAL_SCROLL_STATE) => void>} */
const subscribers = new Set();
let rafId = null;
let lastScrollY = 0;
let listenerAttached = false;
let currentState = INITIAL_SCROLL_STATE;

function readScrollState() {
  if (typeof window === 'undefined') return INITIAL_SCROLL_STATE;
  const y = Math.max(0, window.scrollY);
  return { scrolled: y > 8, scrollDir: y > 8 ? 'down' : null };
}

function onScroll() {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(() => {
    const y = Math.max(0, window.scrollY);
    const THRESHOLD = 8;

    const newScrolled = y > THRESHOLD;
    const newDir =
      y <= THRESHOLD ? null :
        y > lastScrollY ? 'down' : 'up';

    if (newScrolled !== currentState.scrolled || newDir !== currentState.scrollDir) {
      currentState = { scrolled: newScrolled, scrollDir: newDir };
      subscribers.forEach((cb) => cb(currentState));
    }

    lastScrollY = y;
  });
}

function attachListener() {
  if (listenerAttached) return;
  listenerAttached = true;
  lastScrollY = typeof window !== 'undefined' ? Math.max(0, window.scrollY) : 0;
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function detachListener() {
  if (subscribers.size > 0) return;
  listenerAttached = false;
  window.removeEventListener('scroll', onScroll);
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

/**
 * Hook theo dõi scroll — dùng singleton listener, không nhân bản RAF.
 * @returns {{ scrolled: boolean, scrollDir: 'up' | 'down' | null }}
 */
export function useScrollHeader() {
  const [state, setState] = useState(INITIAL_SCROLL_STATE);
  const stateRef = useRef(INITIAL_SCROLL_STATE);

  useEffect(() => {
    const handler = (newState) => {
      if (
        newState.scrolled !== stateRef.current.scrolled ||
        newState.scrollDir !== stateRef.current.scrollDir
      ) {
        stateRef.current = newState;
        setState(newState);
      }
    };

    subscribers.add(handler);
    attachListener();

    const synced = readScrollState();
    currentState = synced;
    stateRef.current = synced;
    setState(synced);

    return () => {
      subscribers.delete(handler);
      detachListener();
    };
  }, []);

  return state;
}
