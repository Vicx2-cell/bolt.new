"use client";

import { en, type TranslationKey } from "./translations/en";
import { pidgin } from "./translations/pidgin";
import { yoruba } from "./translations/yoruba";
import { igbo } from "./translations/igbo";
import { hausa } from "./translations/hausa";

export type Language = "en" | "pidgin" | "yoruba" | "igbo" | "hausa";

export const LANGUAGES: Record<Language, { label: string; flag: string; nativeLabel: string }> = {
  en:     { label: "English",       flag: "🇬🇧", nativeLabel: "English" },
  pidgin: { label: "Nigerian Pidgin", flag: "🇳🇬", nativeLabel: "Pidgin" },
  yoruba: { label: "Yoruba",         flag: "🇳🇬", nativeLabel: "Yorùbá" },
  igbo:   { label: "Igbo",           flag: "🇳🇬", nativeLabel: "Igbo" },
  hausa:  { label: "Hausa",          flag: "🇳🇬", nativeLabel: "Hausa" },
};

const translations: Record<Language, Partial<Record<TranslationKey, string>>> = {
  en,
  pidgin,
  yoruba,
  igbo,
  hausa,
};

export function t(lang: Language, key: TranslationKey, vars?: Record<string, string>): string {
  const langMap = translations[lang] ?? {};
  const raw = (langMap[key] ?? en[key] ?? key) as string;

  if (!vars) return raw;
  return Object.entries(vars).reduce(
    (str, [k, v]) => str.replace(new RegExp(`\\{${k}\\}`, "g"), v),
    raw
  );
}

export function getStoredLanguage(): Language {
  if (typeof window === "undefined") return "en";
  return (localStorage.getItem("dill_language") as Language) ?? "en";
}

export function setStoredLanguage(lang: Language): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("dill_language", lang);
}

export { type TranslationKey };
