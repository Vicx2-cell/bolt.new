'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { syncPendingTransactions, isOnline } from '@/lib/offline';

export function useOffline() {
  const [offline, setOffline] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const { data: session } = useSession();

  useEffect(() => {
    setOffline(!isOnline());

    const handleOnline = async () => {
      setOffline(false);
      if (session?.user?.id) {
        setSyncing(true);
        try {
          await syncPendingTransactions(session.user.id);
          setPendingCount(0);
        } finally {
          setSyncing(false);
        }
      }
    };

    const handleOffline = () => setOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [session?.user?.id]);

  const sync = useCallback(async () => {
    if (!session?.user?.id || !isOnline()) return;
    setSyncing(true);
    try {
      const count = await syncPendingTransactions(session.user.id);
      if (count > 0) setPendingCount(0);
    } finally {
      setSyncing(false);
    }
  }, [session?.user?.id]);

  return { offline, syncing, pendingCount, setPendingCount, sync };
}
