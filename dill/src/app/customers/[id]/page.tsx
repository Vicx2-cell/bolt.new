'use client';

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Toast';
import { useToast } from '@/components/ui/Toast';
import { useI18n, useCurrency } from '@/hooks/useI18n';
import { formatMoney } from '@/lib/currencies';
import { formatRelativeTime } from '@/lib/utils';
import { buildWhatsAppDebtReminder } from '@/lib/whatsapp';
import { getTranslations } from '@/i18n';
import type { CustomerWithStats, Language } from '@/types';

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { t, lang } = useI18n();
  const currency = useCurrency();
  const { showToast } = useToast();
  const [customer, setCustomer] = useState<CustomerWithStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentLink, setPaymentLink] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/customers/${id}`)
      .then((r) => r.json())
      .then((d) => { if (d.success) setCustomer(d.data); })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSendReminder = () => {
    if (!customer?.phone || !customer.totalOwed) return;
    const translations = getTranslations(lang as Language);
    const url = buildWhatsAppDebtReminder(
      customer.phone, customer.name, customer.totalOwed, currency, translations, paymentLink ?? undefined
    );
    window.open(url, '_blank');
    showToast(t('customers.reminder_sent'), 'success', '📲');
  };

  const handleCreatePaymentLink = async () => {
    if (!customer) return;
    setPaymentLoading(true);
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerId: customer.id, amount: customer.totalOwed, currency }),
      });
      const data = await res.json();
      if (!res.ok) { showToast(data.error ?? 'Failed', 'error'); return; }
      setPaymentLink(data.data.paystackLink);
      showToast(t('payment.link_created'), 'success', '🔗');
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleCopyLink = () => {
    if (paymentLink) {
      navigator.clipboard.writeText(paymentLink);
      showToast(t('payment.link_copied'), 'success');
    }
  };

  if (loading) {
    return (
      <AppShell>
        <Header back title="Loading..." />
        <div className="px-4 pt-4 flex flex-col gap-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-20 bg-gray-100 rounded-3xl animate-pulse" />)}
        </div>
      </AppShell>
    );
  }

  if (!customer) {
    return (
      <AppShell>
        <Header back title="Customer" />
        <div className="text-center py-16">
          <p className="text-gray-500">Customer not found</p>
          <Link href="/customers" className="text-brand-600 font-semibold mt-2 block">← Back</Link>
        </div>
      </AppShell>
    );
  }

  const owes = customer.totalOwed > 0;

  return (
    <AppShell>
      <Header back backHref="/customers" title={customer.name} />
      <div className="px-4 pt-4 flex flex-col gap-4">
        {/* Customer card */}
        <Card className="bg-gradient-to-br from-gray-800 to-gray-900 border-0">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-2xl font-black text-white">
              {customer.name[0].toUpperCase()}
            </div>
            <div>
              <p className="text-xl font-black text-white">{customer.name}</p>
              {customer.phone && <p className="text-gray-400 text-sm">{customer.phone}</p>}
              {customer.note && <p className="text-gray-400 text-xs mt-0.5">{customer.note}</p>}
            </div>
          </div>
          <div className="flex gap-4">
            <div>
              <p className="text-xs text-gray-400 mb-0.5">{t('customers.total_owed')}</p>
              <p className={`text-2xl font-black ${owes ? 'text-red-400' : 'text-gray-400'}`}>
                {formatMoney(customer.totalOwed, currency)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-0.5">{t('customers.total_paid')}</p>
              <p className="text-2xl font-black text-green-400">
                {formatMoney(customer.totalPaid, currency)}
              </p>
            </div>
          </div>
        </Card>

        {/* Actions */}
        {owes && (
          <div className="flex flex-col gap-3">
            {customer.phone && (
              <Button size="lg" fullWidth variant="success" onClick={handleSendReminder}
                icon={<span>📲</span>}>
                {t('customers.send_reminder')}
              </Button>
            )}
            {!paymentLink ? (
              <Button size="lg" fullWidth variant="secondary" loading={paymentLoading}
                onClick={handleCreatePaymentLink} icon={<span>🔗</span>}>
                {t('customers.payment_link')}
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button size="lg" className="flex-1" variant="secondary" onClick={handleCopyLink}>
                  📋 Copy Link
                </Button>
                {customer.phone && (
                  <Button size="lg" className="flex-1" variant="success" onClick={handleSendReminder}>
                    📲 Send
                  </Button>
                )}
              </div>
            )}
            <Link href={`/add?customerId=${customer.id}&type=DEBT_PAID`}>
              <Button size="md" fullWidth variant="ghost">
                ✅ {t('customers.mark_paid')}
              </Button>
            </Link>
          </div>
        )}

        {/* Transaction history */}
        {customer.transactions.length > 0 && (
          <div>
            <h3 className="text-sm font-bold text-gray-700 mb-2">Transaction History</h3>
            <div className="flex flex-col gap-2">
              {customer.transactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between bg-white rounded-2xl p-3 border border-gray-100">
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      {tx.type === 'DEBT_CREATED' ? '📋 Debt created' : tx.type === 'DEBT_PAID' ? '✅ Paid' : tx.note ?? tx.type}
                    </p>
                    <p className="text-xs text-gray-400">{formatRelativeTime(tx.createdAt)}</p>
                  </div>
                  <span className={`font-bold ${tx.type === 'DEBT_PAID' ? 'text-green-600' : 'text-red-500'}`}>
                    {tx.type === 'DEBT_PAID' ? '+' : '-'}{formatMoney(tx.amount, tx.currency)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
