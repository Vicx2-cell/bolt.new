'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { AppShell } from '@/components/layout/AppShell';
import { Header } from '@/components/layout/Header';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import { useI18n, useCurrency } from '@/hooks/useI18n';
import { formatMoney, getCurrencySymbol } from '@/lib/currencies';
import { saveOfflineTransaction, isOnline } from '@/lib/offline';
import type { Customer } from '@/types';

type TxType = 'INCOME' | 'EXPENSE' | 'DEBT_CREATED' | 'DEBT_PAID';

const TYPE_OPTIONS: { value: TxType; emoji: string; labelKey: string; color: string }[] = [
  { value: 'INCOME', emoji: '💰', labelKey: 'add.type_income', color: 'bg-green-100 text-green-700 border-green-300' },
  { value: 'EXPENSE', emoji: '💸', labelKey: 'add.type_expense', color: 'bg-red-100 text-red-700 border-red-300' },
  { value: 'DEBT_CREATED', emoji: '📋', labelKey: 'add.type_debt', color: 'bg-yellow-100 text-yellow-700 border-yellow-300' },
  { value: 'DEBT_PAID', emoji: '✅', labelKey: 'add.type_paid', color: 'bg-blue-100 text-blue-700 border-blue-300' },
];

export default function AddMoneyPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { t } = useI18n();
  const currency = useCurrency();
  const { showToast } = useToast();

  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TxType>('INCOME');
  const [note, setNote] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [successAmount, setSuccessAmount] = useState('');

  const amountRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    amountRef.current?.focus();
    fetch('/api/customers?pageSize=50').then((r) => r.json()).then((d) => {
      if (d.success) setCustomers(d.data?.items ?? []);
    }).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount.replace(/,/g, ''));
    if (!numAmount || numAmount <= 0) {
      showToast(t('add.amount_required'), 'error');
      return;
    }

    setLoading(true);

    try {
      if (!isOnline()) {
        await saveOfflineTransaction({
          userId: session?.user?.id ?? '',
          amount: numAmount,
          currency,
          type,
          note: note || undefined,
          customerId: customerId || undefined,
        });
        setSuccessAmount(formatMoney(numAmount, currency));
        setSuccess(true);
        showToast(t('add.offline_saved'), 'info', '📵');
        return;
      }

      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: numAmount, currency, type, note, customerId: customerId || undefined }),
      });
      const data = await res.json();

      if (!res.ok) {
        showToast(data.error ?? t('errors.server_error'), 'error');
        return;
      }

      setSuccessAmount(formatMoney(numAmount, currency));
      setSuccess(true);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setAmount('');
    setNote('');
    setCustomerId('');
    setSuccess(false);
    setTimeout(() => amountRef.current?.focus(), 100);
  };

  if (success) {
    return (
      <AppShell>
        <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center">
          <div className="text-6xl mb-4 animate-bounce-in">🔥</div>
          <h2 className="text-4xl font-black text-gray-900 mb-2">
            {successAmount}
          </h2>
          <p className="text-xl text-green-600 font-bold mb-1">{t('add.success')} ✅</p>
          <p className="text-gray-500 text-sm mb-10">Recorded successfully</p>
          <div className="flex flex-col gap-3 w-full max-w-xs">
            <Button size="lg" fullWidth onClick={handleReset}>
              ➕ Add Another
            </Button>
            <Button size="lg" fullWidth variant="secondary" onClick={() => router.push('/')}>
              Go Home
            </Button>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Header title={t('add.title')} back />
      <div className="px-4 pt-4">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Amount input — HUGE */}
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-black text-gray-400">
              {getCurrencySymbol(currency)}
            </div>
            <input
              ref={amountRef}
              type="number"
              inputMode="decimal"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full h-20 text-4xl font-black text-gray-900 bg-white rounded-3xl border-2 border-gray-200 focus:border-brand-400 focus:outline-none focus:ring-0 pl-14 pr-4 transition-colors"
            />
          </div>

          {/* Transaction type selector */}
          <div>
            <p className="text-sm font-medium text-gray-600 mb-2">Type</p>
            <div className="grid grid-cols-2 gap-2">
              {TYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setType(opt.value)}
                  className={`flex items-center gap-2 h-12 px-4 rounded-2xl border-2 font-semibold text-sm transition-all touch-manipulation ${
                    type === opt.value
                      ? opt.color + ' border-opacity-100 scale-[1.02]'
                      : 'bg-gray-50 text-gray-600 border-gray-200'
                  }`}
                >
                  <span>{opt.emoji}</span>
                  <span>{t(opt.labelKey)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Customer selector (for debt types) */}
          {(type === 'DEBT_CREATED' || type === 'DEBT_PAID') && customers.length > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-600 mb-2">{t('add.customer_label')}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCustomerId('')}
                  className={`h-10 px-4 rounded-xl text-sm font-medium border-2 transition-all ${
                    !customerId ? 'border-brand-400 bg-brand-50 text-brand-700' : 'border-gray-200 text-gray-600'
                  }`}
                >
                  None
                </button>
                {customers.slice(0, 8).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCustomerId(c.id)}
                    className={`h-10 px-4 rounded-xl text-sm font-medium border-2 transition-all ${
                      customerId === c.id ? 'border-brand-400 bg-brand-50 text-brand-700' : 'border-gray-200 text-gray-600'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Note */}
          <Textarea
            label={t('add.note_placeholder')}
            placeholder={t('add.note_placeholder')}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
          />

          <Button
            type="submit"
            size="xl"
            fullWidth
            loading={loading}
            className="shadow-lg shadow-brand-200"
          >
            {t('add.save_button')} ✓
          </Button>
        </form>
      </div>
    </AppShell>
  );
}
