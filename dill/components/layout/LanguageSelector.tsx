"use client";

import React, { useState, useRef, useEffect } from "react";
import { useLanguage } from "@/lib/language-context";
import { LANGUAGES, type Language } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LanguageSelector() {
  const { language, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const current = LANGUAGES[language];

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex items-center gap-1.5 rounded-full px-3 py-1.5",
          "bg-white/10 hover:bg-white/20 transition-colors",
          "text-sm font-medium text-white"
        )}
        aria-label="Change language"
      >
        <span className="text-base">{current.flag}</span>
        <span className="hidden xs:inline">{current.nativeLabel}</span>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 z-50 w-48 rounded-2xl bg-white shadow-xl border border-gray-100 overflow-hidden">
          {Object.entries(LANGUAGES).map(([code, info]) => (
            <button
              key={code}
              onClick={() => {
                setLanguage(code as Language);
                setOpen(false);
              }}
              className={cn(
                "flex w-full items-center gap-3 px-4 py-3 text-sm text-left",
                "hover:bg-gray-50 transition-colors",
                language === code && "bg-brand-50 text-brand-700 font-semibold"
              )}
            >
              <span className="text-lg">{info.flag}</span>
              <span>{info.nativeLabel}</span>
              {language === code && <span className="ml-auto text-brand-500">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
