"use client";

import React, { useEffect, useState } from "react";
import { useOffline } from "@/hooks/useOffline";
import { useLanguage } from "@/lib/language-context";
import { syncToServer } from "@/lib/offline/sync";
import { WifiOff, RefreshCw, CheckCircle } from "lucide-react";

export function OfflineBanner() {
  const { isOffline, pendingCount } = useOffline();
  const { t } = useLanguage();
  const [syncing, setSyncing] = useState(false);
  const [synced, setSynced] = useState(false);

  useEffect(() => {
    if (!isOffline && pendingCount > 0) {
      handleSync();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOffline]);

  async function handleSync() {
    setSyncing(true);
    try {
      await syncToServer();
      setSynced(true);
      setTimeout(() => setSynced(false), 3000);
    } finally {
      setSyncing(false);
    }
  }

  if (!isOffline && !syncing && !synced) return null;

  return (
    <div className={`
      flex items-center justify-between px-4 py-2 text-sm font-medium
      ${isOffline ? "bg-accent-500 text-white" : synced ? "bg-brand-500 text-white" : "bg-blue-500 text-white"}
    `}>
      <div className="flex items-center gap-2">
        {isOffline && <WifiOff className="h-4 w-4 shrink-0" />}
        {syncing && <RefreshCw className="h-4 w-4 shrink-0 animate-spin" />}
        {synced && <CheckCircle className="h-4 w-4 shrink-0" />}
        <span>
          {isOffline
            ? t("offline_message")
            : syncing
            ? t("syncing")
            : t("synced")}
        </span>
      </div>
      {isOffline && pendingCount > 0 && (
        <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">
          {t("pending_sync", { count: String(pendingCount) })}
        </span>
      )}
    </div>
  );
}
