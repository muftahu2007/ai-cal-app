import { useSession } from '@clerk/expo';
import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from 'react';

import { syncClerkUserToFirestore } from '@/lib/userSync';

export type FirestoreSyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

interface SyncResultState {
  key: string;
  status: 'synced' | 'error';
  error: string | null;
}

interface FirestoreSyncContextValue {
  status: FirestoreSyncStatus;
  error: string | null;
  retry: () => void;
}

const FirestoreSyncContext = createContext<FirestoreSyncContextValue | null>(null);

/**
 * Global provider that syncs any signed-in Clerk user into Firestore (`users/{user.id}`).
 */
export function FirestoreSyncProvider({ children }: PropsWithChildren) {
  const { session } = useSession();
  const user = session?.user;
  const [result, setResult] = useState<SyncResultState | null>(null);
  const [attempt, setAttempt] = useState(0);

  const syncKey =
    session && user
      ? [
          session.id,
          user.id,
          user.primaryEmailAddress?.emailAddress ?? '',
          user.firstName ?? '',
          user.lastName ?? '',
          user.fullName ?? '',
          user.imageUrl ?? '',
          attempt,
        ].join('|')
      : null;

  useEffect(() => {
    if (!syncKey || !session || result?.key === syncKey) {
      return;
    }

    let isCancelled = false;

    session.getToken()
      .then(syncClerkUserToFirestore)
      .then(() => {
        if (isCancelled) return;
        setResult({ key: syncKey, status: 'synced', error: null });
      })
      .catch((err: unknown) => {
        if (isCancelled) return;
        console.error('[Firestore User Sync Error]', err);
        const message = err instanceof Error ? err.message : 'Failed to sync user to Firestore.';
        setResult({ key: syncKey, status: 'error', error: message });
      });

    return () => {
      isCancelled = true;
    };
  }, [syncKey, session, result?.key]);

  const retry = useCallback(() => {
    setAttempt((prev) => prev + 1);
  }, []);

  let value: FirestoreSyncContextValue;
  if (!syncKey) {
    value = { status: 'idle', error: null, retry };
  } else if (result?.key === syncKey) {
    value = { status: result.status, error: result.error, retry };
  } else {
    value = { status: 'syncing', error: null, retry };
  }

  return createElement(FirestoreSyncContext.Provider, { value }, children);
}

/**
 * Reads the global Clerk-to-Firestore user sync status and retry helper.
 */
export function useSyncUserToFirestore(): FirestoreSyncContextValue {
  const context = useContext(FirestoreSyncContext);
  if (!context) {
    throw new Error('useSyncUserToFirestore must be used inside <FirestoreSyncProvider>.');
  }
  return context;
}
