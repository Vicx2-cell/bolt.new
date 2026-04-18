'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useI18n, useCurrency } from '@/hooks/useI18n';
import { formatMoney, formatMoneyCompact } from '@/lib/currencies';
import { formatRelativeTime, getGreeting } from '@/lib/utils';
import { shareToWhatsApp } from '@/lib/whatsapp';
import type { DashboardStats, TransactionWithCustomer } from '@/types';

export default function DashboardPage() {
  const { data: session } = useSession();
  const { t, translations } = useI18n();
  const currency = useCurrency();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentTxs, setRecentTxs] = useState<TransactionWithCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [statsRes, txsRes] = await Promise.all([
        fetch('/api/dashboard'),
        fetch('/api/transactions?period=today&pageSize=5'),
      ]);
      const [statsData, txsData] = await Promise.all([statsRes.json(), txsRes.json()]);
      if (statsData.success) setStats(statsData.data);
      if (txsData.success) setRecentTxs(txsData.data?.items ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleShare = () => {
    if (!stats || !translations) return;
    const appUrl = window.location.origin;
    const message = [
      `My DILL summary for today:`,
      `💰 Earned: ${formatMoney(stats.todayIncome, currency)}`,
      `👥 Owed: ${formatMoney(stats.totalOwed, currency)}`,
      ``,
      `Track your money too → ${appUrl}`,
    ].join('\n');
    shareToWhatsApp(message);
    fetch('/api/referral', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ channel: 'whatsapp_summary' }) });
  };

  const greetingKey = getGreeting();
  const name = session?.user?.name?.split(' ')[0] ?? 'there';

  const diff = stats ? stats.todayIncome - stats.yesterdayIncome : 0;
  const diffPct = stats?.yesterdayIncome ? Math.round(Math.abs(diff / stats.yesterdayIncome) * 100) : null;

  return (
    <AppShell>
      <div className="px-4 pt-5 pb-4">
        {/* Greeting */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-sm text-gray-500">{t(greetingKey)} 👋</p>
            <h1 className="text-2xl font-black text-gray-900">{name}</h1>
          </div>
          {stats && stats.streakDays > 1 && (
            <div className="flex flex-col items-center bg-orange-50 border border-orange-100 rounded-2xl px-3 py-2">
              <span className="text-xl">🔥</span>
              <span className="text-xs font-bold text-orange-600">{stats.streakDays}d</span>
            </div>
          )}
        </div>

        {/* Today's Income — BIG */}
        <Card className="bg-gradient-to-br from-brand-500 to-brand-700 border-0 mb-4 relative overflow-hidden">
          <div className="text-brand-100 text-sm font-medium mb-1">{t('dashboard.today_income')}</div>
          {loading ? (
            <div className="h-14 bg-brand-400/30 rounded-2xl animate-pulse" />
          ) : (
            <div className="text-money text-white font-black">
              {formatMoney(stats?.todayIncome ?? 0, currency)}
            </div>
          )}

          {/* Yesterday comparison */}
          {!loading && stats && (
            <div className="mt-2 flex items-center gap-2">
              <span className={`text-sm font-medium ${diff >= 0 ? 'text-brand-100' : 'text-red-200'}`}>
                {diff > 0 ? '↑' : diff < 0 ? '↓' : '→'}{' '}
                {diffPct !== null
                  ? `${diffPct}% ${diff >= 0 ? t('dashboard.more_than_yesterday') : t('dashboard.less_than_yesterday')}`
                  : t('dashboard.same_as_yesterday')}
              </span>
            </div>
          )}

          {/* Decorative circle */}
          <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full" />
          <div className="absolute -right-4 -bottom-8 w-24 h-24 bg-white/5 rounded-full" />
        </Card>

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {/* Money owed */}
          <Card className="border-red-100 bg-red-50" padding="sm">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-base">💸</span>
              <span className="text-xs font-medium text-red-600">{t('dashboard.money_owed')}</span>
            </div>
            {loading ? (
              <div className="h-7 bg-red-100 rounded animate-pulse" />
            ) : (
              <div className="text-money-sm text-red-600 font-black">
                {formatMoneyCompact(stats?.totalOwed ?? 0, currency)}
              </div>
            )}
            {stats && stats.totalDebtors > 0 && (
              <Link href="/customers?tab=debtors" className="text-xs text-red-400 mt-0.5 block">
                {stats.totalDebtors} {t('dashboard.debtors')} →
              </Link>
            )}
          </Card>

          {/* Weekly */}
          <Card className="border-brand-100 bg-brand-50" padding="sm">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-base">📅</span>
              <span className="text-xs font-medium text-brand-600">{t('dashboard.weekly_summary')}</span>
            </div>
            {loading ? (
              <div className="h-7 bg-brand-100 rounded animate-pulse" />
            ) : (
              <div className="text-money-sm text-brand-700 font-black">
                {formatMoneyCompact(stats?.weekIncome ?? 0, currency)}
              </div>
            )}
          </Card>
        </div>

        {/* Record Money CTA */}
        <Link href="/add">
          <Button
            size="xl"
            fullWidth
            className="mb-4 shadow-lg shadow-brand-200 text-xl font-black"
          >
            ➕ {t('dashboard.record_money')}
          </Button>
        </Link>

        {/* Recent transactions */}
        {recentTxs.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-bold text-gray-700">{t('common.today')}</h2>
              <Link href="/transactions" className="text-sm text-brand-600 font-medium">
                {t('dashboard.view_all')}
              </Link>
            </div>
            <div className="flex flex-col gap-2">
              {recentTxs.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between bg-white rounded-2xl p-3 border border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-base ${
                      tx.type === 'INCOME' || tx.type === 'DEBT_PAID' ? 'bg-green-100' : 'bg-red-100'
                    }`}>
                      {tx.type === 'INCOME' ? '💰' : tx.type === 'DEBT_PAID' ? '✅' : tx.type === 'DEBT_CREATED' ? '📋' : '💸'}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 leading-tight">
                        {tx.customer?.name ?? tx.note ?? (tx.type === 'INCOME' ? t('transactions.income_label') : t('transactions.expense_label'))}
                      </p>
                      <p className="text-xs text-gray-400">{formatRelativeTime(tx.createdAt)}</p>
                    </div>
                  </div>
                  <span className={`font-bold text-base ${
                    tx.type === 'INCOME' || tx.type === 'DEBT_PAID' ? 'text-green-600' : 'text-red-500'
                  }`}>
                    {tx.type === 'EXPENSE' ? '-' : '+'}
                    {formatMoney(tx.amount, tx.currency)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Share summary */}
        <button
          onClick={handleShare}
          className="w-full flex items-center justify-center gap-2 h-12 rounded-2xl border-2 border-green-200 bg-green-50 text-green-700 font-semibold text-sm hover:bg-green-100 transition-colors"
        >
          <span>📲</span>
          Share my earnings on WhatsApp
        </button>
      </div>
    </AppShell>
  );
}
