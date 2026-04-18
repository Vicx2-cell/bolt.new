"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useLanguage } from "@/lib/language-context";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { registerSchema } from "@/lib/validations/auth";
import { Mail, Lock, User, Phone, Briefcase } from "lucide-react";
import toast from "react-hot-toast";

export default function RegisterPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [fields, setFields] = useState({
    name: "", email: "", password: "", confirmPassword: "", businessName: "", phone: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  function update(field: string, value: string) {
    setFields((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});

    const parsed = registerSchema.safeParse({
      ...fields,
      businessName: fields.businessName || undefined,
      phone: fields.phone || undefined,
    });

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        fieldErrors[issue.path[0] as string] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    try {
      setLoading(true);
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      if (!res.ok) {
        const err = await res.json();
        if (res.status === 409) {
          setErrors({ email: "Email already in use" });
          return;
        }
        throw new Error(err.error);
      }

      const result = await signIn("credentials", {
        email: fields.email,
        password: fields.password,
        redirect: false,
      });

      if (result?.error) {
        toast.error(t("server_error"));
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
      <div className="flex flex-col items-center justify-center pt-12 pb-8 text-white">
        <span className="text-5xl mb-3">🌿</span>
        <h1 className="text-3xl font-bold">{t("app_name")}</h1>
        <p className="mt-1 text-brand-200 text-sm">{t("app_tagline")}</p>
      </div>

      <div className="flex-1 rounded-t-3xl bg-white px-6 pt-8 pb-8 shadow-2xl">
        <h2 className="text-2xl font-bold text-gray-900 mb-1">{t("create_account")}</h2>
        <p className="text-gray-500 text-sm mb-6">Join thousands of African hustlers tracking their money</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label={t("full_name")}
            placeholder="e.g. Aisha Bello"
            value={fields.name}
            onChange={(e) => update("name", e.target.value)}
            error={errors.name}
            required
            leftAddon={<User className="h-4 w-4" />}
          />

          <Input
            label={t("email")}
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={fields.email}
            onChange={(e) => update("email", e.target.value)}
            error={errors.email}
            required
            leftAddon={<Mail className="h-4 w-4" />}
          />

          <Input
            label={t("phone")}
            type="tel"
            inputMode="numeric"
            placeholder="08012345678"
            value={fields.phone}
            onChange={(e) => update("phone", e.target.value)}
            error={errors.phone}
            leftAddon={<Phone className="h-4 w-4" />}
          />

          <Input
            label={t("business_name")}
            placeholder="e.g. Mama Chidi Superstore"
            value={fields.businessName}
            onChange={(e) => update("businessName", e.target.value)}
            leftAddon={<Briefcase className="h-4 w-4" />}
          />

          <Input
            label={t("password")}
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            value={fields.password}
            onChange={(e) => update("password", e.target.value)}
            error={errors.password}
            required
            leftAddon={<Lock className="h-4 w-4" />}
          />

          <Input
            label={t("confirm_password")}
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            value={fields.confirmPassword}
            onChange={(e) => update("confirmPassword", e.target.value)}
            error={errors.confirmPassword}
            required
            leftAddon={<Lock className="h-4 w-4" />}
          />

          <Button type="submit" fullWidth size="lg" loading={loading} className="mt-2">
            {t("sign_up")}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          {t("already_have_account")}{" "}
          <Link href="/login" className="font-semibold text-brand-600 hover:underline">
            {t("sign_in")}
          </Link>
        </p>
      </div>
    </div>
  );
}
