'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { AppLogo } from '@/components/layout/Header';
import { useToast } from '@/components/ui/Toast';
import { CURRENCIES, LANGUAGES } from '@/types';

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    currency: 'NGN',
    language: 'en',
    referralCode: searchParams.get('ref') ?? '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateStep1 = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email) errs.email = 'Email is required';
    if (!form.password || form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) { if (validateStep1()) setStep(2); return; }

    setLoading(true);
    try {
      const res = await fetch('/api/user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        showToast(data.error ?? 'Failed to create account', 'error');
        return;
      }

      // Auto sign-in
      const result = await signIn('credentials', {
        email: form.email,
        password: form.password,
        redirect: false,
      });

      if (result?.ok) {
        showToast('Welcome to DILL! 🎉', 'success');
        router.push('/');
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-600 to-brand-800 flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-12 pb-8">
        <div className="text-center mb-6">
          <AppLogo size="lg" />
          <p className="text-brand-100 mt-1 text-sm">Start tracking your money today</p>
        </div>

        <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl">
          {/* Step indicator */}
          <div className="flex gap-2 mb-5">
            {[1, 2].map((s) => (
              <div
                key={s}
                className={`flex-1 h-1.5 rounded-full transition-all ${
                  s <= step ? 'bg-brand-500' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>

          <h1 className="text-xl font-bold text-gray-900 mb-1">
            {step === 1 ? 'Create your account' : 'Set your preferences'}
          </h1>
          <p className="text-gray-500 text-sm mb-5">
            {step === 1 ? 'Join thousands of hustlers using DILL' : 'Pick your currency and language'}
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {step === 1 ? (
              <>
                <Input
                  label="Your full name"
                  placeholder="Amaka Okonkwo"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  error={errors.name}
                  autoComplete="name"
                />
                <Input
                  label="Email address"
                  type="email"
                  placeholder="you@email.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  error={errors.email}
                  autoComplete="email"
                  inputMode="email"
                />
                <Input
                  label="Password"
                  type="password"
                  placeholder="At least 6 characters"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  error={errors.password}
                  autoComplete="new-password"
                />
                <Input
                  label="Phone (optional)"
                  type="tel"
                  placeholder="+2348012345678"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  inputMode="tel"
                />
              </>
            ) : (
              <>
                <Select
                  label="Your currency"
                  value={form.currency}
                  onChange={(e) => setForm({ ...form, currency: e.target.value })}
                  options={CURRENCIES.map((c) => ({ value: c.code, label: `${c.symbol} ${c.name} (${c.code})` }))}
                />
                <Select
                  label="Your language"
                  value={form.language}
                  onChange={(e) => setForm({ ...form, language: e.target.value })}
                  options={LANGUAGES.map((l) => ({ value: l.code, label: `${l.flag} ${l.name}` }))}
                />
                <Input
                  label="Referral code (optional)"
                  placeholder="e.g. AMAKA2024"
                  value={form.referralCode}
                  onChange={(e) => setForm({ ...form, referralCode: e.target.value })}
                  hint="Invite 3 friends → Get Pro free!"
                />
              </>
            )}

            <Button type="submit" size="lg" fullWidth loading={loading} className="mt-1">
              {step === 1 ? 'Continue →' : 'Create Account'}
            </Button>
          </form>

          <div className="mt-5 text-center">
            <p className="text-sm text-gray-500">
              Already have an account?{' '}
              <Link href="/login" className="text-brand-600 font-semibold">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
