"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { useOffline } from "@/hooks/useOffline";
import { LanguageSelector } from "./LanguageSelector";
import { Wifi, WifiOff } from "lucide-react";

interface HeaderProps {
  title?: string;
  showBack?: boolean;
  backHref?: string;
  rightAction?: React.ReactNode;
}

export function Header({ title, showBack, backHref = "/", rightAction }: HeaderProps) {
  const { t } = useLanguage();
  const { isOffline } = useOffline();

  return (
    <header className="sticky top-0 z-40 bg-brand-600 text-white shadow-md">
      <div className="flex items-center justify-between px-4 py-3 max-w-lg mx-auto">
        <div className="flex items-center gap-3">
          {showBack ? (
            <Link
              href={backHref}
              className="flex items-center justify-center w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              aria-label={t("back")}
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
          ) : (
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl">🌿</span>
              <span className="font-bold text-lg">{t("app_name")}</span>
            </Link>
          )}
          {title && <h1 className="font-semibold text-lg">{title}</h1>}
        </div>

        <div className="flex items-center gap-2">
          {isOffline && (
            <div
              className="flex items-center gap-1 rounded-full bg-accent-500 px-2 py-1 text-xs font-medium"
              title={t("offline_message")}
            >
              <WifiOff className="h-3 w-3" />
              <span className="hidden xs:inline">{t("offline_mode")}</span>
            </div>
          )}
          {!isOffline && (
            <div className="flex items-center text-brand-200">
              <Wifi className="h-4 w-4" />
            </div>
          )}
          {rightAction}
          <LanguageSelector />
        </div>
      </div>
    </header>
  );
}
