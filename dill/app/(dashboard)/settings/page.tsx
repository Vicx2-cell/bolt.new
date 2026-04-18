"use client";

import React, { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { useLanguage } from "@/lib/language-context";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { LANGUAGES, type Language } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { LogOut, Globe, User, ChevronRight } from "lucide-react";
import toast from "react-hot-toast";

export default function SettingsPage() {
  const { t, language, setLanguage } = useLanguage();
  const { data: session } = useSession();
  const [showProfile, setShowProfile] = useState(false);
  const [name, setName] = useState(session?.user?.name ?? "");
  const [saving, setSaving] = useState(false);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      // In production — POST /api/user/profile
      await new Promise((r) => setTimeout(r, 500));
      toast.success(t("settings_saved"));
      setShowProfile(false);
    } finally {
      setSaving(false);
    }
  }

  const currencies = [
    { code: "NGN", label: "Nigerian Naira (₦)" },
    { code: "GHS", label: "Ghana Cedis (₵)" },
    { code: "KES", label: "Kenyan Shillings (KSh)" },
    { code: "XOF", label: "CFA Francs (CFA)" },
    { code: "UGX", label: "Ugandan Shillings (USh)" },
    { code: "TZS", label: "Tanzanian Shillings (TZS)" },
    { code: "ZAR", label: "South African Rand (R)" },
  ];

  return (
    <>
      <Header title={t("settings_title")} showBack backHref="/" />

      <div className="page-content px-4 space-y-5">
        {/* Profile */}
        <Card>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-brand-600 flex items-center justify-center text-white text-xl font-bold">
              {(session?.user?.name ?? "U").charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-gray-900">{session?.user?.name}</p>
              <p className="text-sm text-gray-500 truncate">{session?.user?.email}</p>
            </div>
            <button
              onClick={() => setShowProfile((v) => !v)}
              className="p-2 rounded-full hover:bg-gray-100"
            >
              <ChevronRight className={cn("h-5 w-5 text-gray-400 transition-transform", showProfile && "rotate-90")} />
            </button>
          </div>

          {showProfile && (
            <form onSubmit={handleSaveProfile} className="mt-4 pt-4 border-t border-gray-100 space-y-4">
              <Input
                label={t("your_name")}
                value={name}
                onChange={(e) => setName(e.target.value)}
                leftAddon={<User className="h-4 w-4" />}
              />
              <Button type="submit" fullWidth loading={saving}>
                {t("save_settings")}
              </Button>
            </form>
          )}
        </Card>

        {/* Language */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <Globe className="h-5 w-5 text-brand-600" />
            <h2 className="font-bold text-gray-900">{t("language")}</h2>
          </div>
          <div className="space-y-2">
            {Object.entries(LANGUAGES).map(([code, info]) => (
              <button
                key={code}
                onClick={() => {
                  setLanguage(code as Language);
                  toast.success(t("settings_saved"));
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition-colors",
                  language === code
                    ? "bg-brand-50 border border-brand-200"
                    : "bg-gray-50 border border-transparent hover:bg-gray-100"
                )}
              >
                <span className="text-2xl">{info.flag}</span>
                <div className="flex-1">
                  <p className={cn("font-semibold", language === code ? "text-brand-700" : "text-gray-700")}>
                    {info.nativeLabel}
                  </p>
                  <p className="text-xs text-gray-400">{info.label}</p>
                </div>
                {language === code && (
                  <span className="text-brand-500 font-bold">✓</span>
                )}
              </button>
            ))}
          </div>
        </Card>

        {/* Currency */}
        <Card>
          <h2 className="font-bold text-gray-900 mb-3">{t("currency")}</h2>
          <div className="space-y-2">
            {currencies.map(({ code, label }) => (
              <div key={code} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <span className="text-sm text-gray-700">{label}</span>
                <span className="text-xs font-mono text-gray-400">{code}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-3">Currency selection coming in the next update.</p>
        </Card>

        {/* About */}
        <Card>
          <h2 className="font-bold text-gray-900 mb-3">{t("about")}</h2>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex justify-between">
              <span>{t("version")}</span>
              <span className="font-mono text-gray-400">1.0.0</span>
            </div>
            <div className="flex justify-between">
              <span>Made for</span>
              <span>🌍 Africa</span>
            </div>
            <div className="flex justify-between">
              <span>Offline support</span>
              <span className="text-brand-600 font-semibold">✓ Yes</span>
            </div>
            <div className="flex justify-between">
              <span>WhatsApp reminders</span>
              <span className="text-brand-600 font-semibold">✓ Yes</span>
            </div>
          </div>
        </Card>

        {/* Sign out */}
        <Button
          variant="outline"
          fullWidth
          size="lg"
          onClick={() => signOut({ callbackUrl: "/login" })}
          leftIcon={<LogOut className="h-5 w-5 text-danger-500" />}
          className="border-danger-200 text-danger-600 hover:bg-danger-50"
        >
          {t("sign_out")}
        </Button>
      </div>
    </>
  );
}
