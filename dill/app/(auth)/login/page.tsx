"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useLanguage } from "@/lib/language-context";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Mail, Lock } from "lucide-react";
import toast from "react-hot-toast";

export default function LoginPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});

    if (!email) { setErrors({ email: t("required_field") }); return; }
    if (!password) { setErrors({ password: t("required_field") }); return; }

    try {
      setLoading(true);
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        toast.error("Invalid email or password");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      toast.error(t("server_error"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-brand-600 to-brand-700">
      {/* Top brand area */}
      <div className="flex flex-col items-center justify-center pt-16 pb-10 text-white">
        <span className="text-6xl mb-4">🌿</span>
        <h1 className="text-4xl font-bold tracking-tight">{t("app_name")}</h1>
        <p className="mt-2 text-brand-200 text-center px-8">{t("app_tagline")}</p>
      </div>

      {/* Auth card */}
      <div className="flex-1 rounded-t-3xl bg-white px-6 pt-8 pb-safe shadow-2xl">
        <h2 className="text-2xl font-bold text-gray-900 mb-1">{t("welcome_back")}</h2>
        <p className="text-gray-500 text-sm mb-6">{t("enter_credentials")}</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label={t("email")}
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
            required
            leftAddon={<Mail className="h-4 w-4" />}
          />

          <Input
            label={t("password")}
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            required
            leftAddon={<Lock className="h-4 w-4" />}
          />

          <Button type="submit" fullWidth size="lg" loading={loading} className="mt-2">
            {t("sign_in")}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          {t("no_account")}{" "}
          <Link href="/register" className="font-semibold text-brand-600 hover:underline">
            {t("sign_up")}
          </Link>
        </p>
      </div>
    </div>
  );
}
