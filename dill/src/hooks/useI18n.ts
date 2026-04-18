'use client';

import { useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { getTranslations, t as interpolate } from '@/i18n';
import type { Language } from '@/types';
import type { Translations } from '@/i18n';

export function useI18n() {
  const { data: session } = useSession();
  const lang = (session?.user?.language ?? 'en') as Language;
  const translations = getTranslations(lang);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>): string => {
      const keys = key.split('.');
      let val: unknown = translations;
      for (const k of keys) {
        val = (val as Record<string, unknown>)?.[k];
      }
      if (typeof val !== 'string') return key;
      return vars ? interpolate(val, vars) : val;
    },
    [translations]
  );

  return { t, lang, translations };
}

export function useCurrency() {
  const { data: session } = useSession();
  return session?.user?.currency ?? 'NGN';
}
