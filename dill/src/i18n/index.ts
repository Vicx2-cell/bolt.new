import { en } from './en';
import { pidgin } from './pidgin';
import { yo } from './yo';
import { ig } from './ig';
import { ha } from './ha';
import type { Translations } from './en';
import type { Language } from '@/types';

export type { Translations };
export { en, pidgin, yo, ig, ha };

const translations: Record<Language, Translations> = { en, pidgin, yo, ig, ha };

export function getTranslations(lang: Language): Translations {
  return translations[lang] ?? en;
}

/**
 * Interpolate {key} placeholders in a translated string.
 */
export function t(str: string, vars?: Record<string, string | number>): string {
  if (!vars) return str;
  return str.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? `{${key}}`));
}

export function getLanguageName(code: Language): string {
  const names: Record<Language, string> = {
    en: 'English',
    pidgin: 'Pidgin',
    yo: 'Yorùbá',
    ig: 'Igbo',
    ha: 'Hausa',
  };
  return names[code] ?? 'English';
}
