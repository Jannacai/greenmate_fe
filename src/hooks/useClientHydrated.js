'use client';

import { useSyncExternalStore } from 'react';

function subscribeNoop() {
  return () => {};
}

/** SSR=false · client sau hydrate=true — tránh mismatch state chỉ có trên browser. */
export function useClientHydrated() {
  return useSyncExternalStore(subscribeNoop, () => true, () => false);
}
