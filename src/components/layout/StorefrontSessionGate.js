import { Suspense } from 'react';
import Header from '@/components/layout/Header';
import StorefrontSessionProvider from '@/components/providers/StorefrontSessionProvider';
import { resolveUserSessionState } from '@/lib/auth/resolveUserSessionState';

/**
 * Một lần verify / request — header + Zustand session (tránh 2 Suspense + 2 await song song).
 */
async function StorefrontSessionGateInner() {
  const state = await resolveUserSessionState();
  const initialLoggedIn = state.kind === 'authenticated';
  const sessionHygiene =
    state.kind === 'blocked' || state.kind === 'pending' || state.kind === 'stale'
      ? state.kind
      : null;

  return (
    <>
      <StorefrontSessionProvider
        initialLoggedIn={initialLoggedIn}
        sessionHygiene={sessionHygiene}
      />
      <Header initialLoggedIn={initialLoggedIn} />
    </>
  );
}

/**
 * @returns {JSX.Element}
 */
export default function StorefrontSessionGate() {
  return (
    <Suspense fallback={<Header initialLoggedIn={false} />}>
      <StorefrontSessionGateInner />
    </Suspense>
  );
}
