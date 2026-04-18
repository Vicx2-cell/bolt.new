'use client';

import { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { AppShell } from '@/components/layout/AppShell';
import { Header, AppLogo } from '@/components/layout/Header';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { ConfirmModal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { useI18n, useCurrency } from '@/hooks/useI18n';
import { CURRENCIES, LANGUAGES, PLAN_LIMITS } from '@/types';
import { buildInviteMessage, shareToWhatsApp } from '@/lib/whatsapp';
import { getTranslations } from '@/i18n';
import type { Language } from '@/types';

export default function SettingsPage() {
  const { data: session, update } = useSession();
  const { t, lang, translations } = useI18n();
  const currency = useCurrency();
  const { showToast } = useToast();

  const [saving, setSaving] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [form, setForm] = useState({
    name: session?.user?.name ?? '',
    language: lang,
    currency: currency,
    dailyReminder: true,
    reminderTime: '20:00',
  });
  const [referralData, setReferralData] = useState<{
    referralCode: string;
    referralLink: string;
    referralCount: number;
    proUnlockAt: number;
    unlocked: boolean;
  } | null>(null);

  const tier = (session?.user as any)?.subscriptionTier ?? 'free';
  const isPro = tier === 'pro';

  useEffect(() => {
    setForm((f) => ({
      ...f,
      name: session?.user?.name ?? f.name,
      language: lang,
      currency,
    }));
  }, [session, lang, currency]);

  useEffect(() => {
    fetch('/api/referral').then((r) => r.json()).then((d) => {
      if (d.success) setReferralData(d.data);
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch('/api/user', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          language: form.language,
          currency: form.currency,
          dailyReminder: form.dailyReminder,
          reminderTime: form.reminderTime,
        }),
      });

      // Update session
      await update({ language: form.language, currency: form.currency });
      showToast(t('settings.saved'), 'success', '✅');
    } finally {
      setSaving(false);
    }
  };

  const handleShareInvite = () => {
    if (!referralData) return;
    const txl = getTranslations(lang as Language);
    const msg = buildInviteMessage(txl, referralData.referralLink);
    shareToWhatsApp(msg);
    fetch('/api/referral', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ channel: 'whatsapp_invite' }) });
  };

  const handleCopyReferral = () => {
    if (referralData?.referralLink) {
      navigator.clipboard.writeText(referralData.referralLink);
      showToast(t('payment.link_copied'), 'success');
    }
  };

  return (
    <AppShell>
      <Header title={t('settings.title')} />
      <div className="px-4 pt-2 pb-8 flex flex-col gap-4">

        {/* Plan banner */}
        <div className={`rounded-3xl p-4 ${isPro ? 'bg-gradient-to-r from-brand-600 to-brand-700' : 'bg-gradient-to-r from-gray-700 to-gray-800'}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-white/70">{t('settings.subscription')}</p>
              <p className="text-lg font-black text-white">{isPro ? '⭐ ' + t('settings.pro_plan') : t('settings.free_plan')}</p>
              {!isPro && (
                <p className="text-xs text-white/70 mt-0.5">{PLAN_LIMITS.free.maxCustomers} customers max</p>
              )}
            </div>
            {!isPro && (
              <button className="bg-white text-gray-900 text-sm font-black px-4 py-2 rounded-2xl">
                {t('settings.upgrade')} →
              </button>
            )}
          </div>
          {!isPro && (
            <p className="text-xs text-white/60 mt-2">{t('settings.upgrade_desc')}</p>
          )}
        </div>

        {/* Account */}
        <div className="bg-white rounded-3xl border border-gray-100 p-5 flex flex-col gap-4">
          <h2 className="text-base font-bold text-gray-800">{t('settings.account')}</h2>
          <Input
            label={t('settings.name_label')}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <div>
            <p className="text-sm text-gray-500 mb-1">{t('settings.email_label')}</p>
            <p className="text-base font-medium text-gray-700">{session?.user?.email}</p>
          </div>
        </div>

        {/* Language & Currency */}
        <div className="bg-white rounded-3xl border border-gray-100 p-5 flex flex-col gap-4">
          <h2 className="text-base font-bold text-gray-800">Language & Currency</h2>
          <Select
            label={t('settings.language')}
            value={form.language}
            onChange={(e) => setForm({ ...form, language: e.target.value as Language })}
            options={LANGUAGES.map((l) => ({ value: l.code, label: `${l.flag} ${l.name}` }))}
          />
          <Select
            label={t('settings.currency')}
            value={form.currency}
            onChange={(e) => setForm({ ...form, currency: e.target.value })}
            options={CURRENCIES.map((c) => ({ value: c.code, label: `${c.symbol} ${c.name} (${c.code})` }))}
          />
        </div>

        {/* Referral */}
        {referralData && (
          <div className="bg-white rounded-3xl border border-gray-100 p-5">
            <h2 className="text-base font-bold text-gray-800 mb-1">Refer & Earn 🎁</h2>
            <p className="text-sm text-gray-500 mb-3">
              Invite 3 friends → Get Pro free! ({referralData.referralCount}/{referralData.proUnlockAt})
            </p>
            <div className="bg-gray-50 rounded-2xl p-3 mb-3">
              <p className="text-xs text-gray-500 mb-0.5">Your referral code</p>
              <p className="text-lg font-black text-brand-600">{referralData.referralCode}</p>
            </div>
            {/* Progress bar */}
            <div className="h-2 bg-gray-100 rounded-full mb-3">
              <div
                className="h-full bg-brand-500 rounded-full transition-all"
                style={{ width: `${Math.min(100, (referralData.referralCount / referralData.proUnlockAt) * 100)}%` }}
              />
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="success" className="flex-1" onClick={handleShareInvite}>
                📲 Share Invite
              </Button>
              <Button size="sm" variant="secondary" onClick={handleCopyReferral}>
                Copy Link
              </Button>
            </div>
          </div>
        )}

        {/* Privacy */}
        <div className="bg-blue-50 border border-blue-100 rounded-3xl p-4 flex items-center gap-3">
          <span className="text-2xl">🔒</span>
          <p className="text-sm text-blue-800 font-medium">{t('settings.privacy_note')}</p>
        </div>

        {/* Support */}
        <a
          href="https://wa.me/+2348000000000?text=Hi%2C%20I%20need%20help%20with%20DILL%20app"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 h-12 rounded-2xl bg-green-100 text-green-700 font-semibold text-sm"
        >
          💬 {t('settings.support')}
        </a>

        {/* Save */}
        <Button size="lg" fullWidth loading={saving} onClick={handleSave}>
          {t('settings.save')}
        </Button>

        {/* Logout */}
        <button
          onClick={() => setShowLogoutConfirm(true)}
          className="h-12 rounded-2xl text-red-500 font-semibold text-sm border border-red-100"
        >
          {t('settings.logout')}
        </button>

        {/* Version */}
        <div className="text-center">
          <AppLogo size="sm" />
          <p className="text-xs text-gray-400 mt-1">{t('settings.version')} 1.0.0</p>
        </div>
      </div>

      <ConfirmModal
        open={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={() => signOut({ callbackUrl: '/login' })}
        title="Sign out?"
        description="You will be signed out of your DILL account."
        confirmLabel={t('settings.logout')}
      />
    </AppShell>
  );
}
