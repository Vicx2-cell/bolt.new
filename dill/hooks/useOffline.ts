"use client";

import { useState, useEffect, useCallback } from "react";

export function useOffline() {
  const [isOnline, setIsOnline] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    setIsOnline(navigator.onLine);

    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);

    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);

    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  const updatePendingCount = useCallback((count: number) => {
    setPendingCount(count);
  }, []);

  return { isOnline, isOffline: !isOnline, pendingCount, updatePendingCount };
}
