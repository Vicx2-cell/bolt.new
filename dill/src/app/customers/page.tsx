'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { Header } from '@/components/layout/Header';
import { Modal, ConfirmModal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Toast';
import { useToast } from '@/components/ui/Toast';
import { useI18n, useCurrency } from '@/hooks/useI18n';
import { useCustomers } from '@/hooks/useCustomers';
import { formatMoney } from '@/lib/currencies';
import { buildWhatsAppUrl, buildDebtReminderMessage } from '@/lib/whatsapp';
import { getTranslations } from '@/i18n';
import type { Customer, Language } from '@/types';

export default function CustomersPage() {
  const { t, lang } = useI18n();
  const currency = useCurrency();
  const { showToast } = useToast();
  const { data: session } = useSession();
  const { customers, loading, fetch, create, remove } = useCustomers();
  const searchParams = useSearchParams();

  const [activeTab, setActiveTab] = useState<'debtors' | 'all'>(
    searchParams.get('tab') === 'debtors' ? 'debtors' : 'all'
  );
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState('');
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', note: '' });
  const [formError, setFormError] = useState('');

  const loadData = useCallback(() => {
    fetch(search || undefined);
  }, [fetch, search]);

  useEffect(() => { loadData(); }, [loadData]);

  const displayCustomers = activeTab === 'debtors'
    ? customers.filter((c) => c.totalOwed > 0)
    : customers;

  const handleAdd = async () => {
    if (!newCustomer.name.trim()) { setFormError('Name is required'); return; }
    setCreating(true);
    try {
      await create(newCustomer);
      setShowAddModal(false);
      setNewCustomer({ name: '', phone: '', note: '' });
      showToast('Customer added!', 'success', '👤');
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Error', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await remove(deleteTarget.id);
      showToast('Customer removed', 'info');
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const handleSendReminder = (customer: Customer) => {
    if (!customer.phone) {
      showToast('No phone number for this customer', 'error');
      return;
    }
    const translations = getTranslations(lang as Language);
    const msg = buildDebtReminderMessage(translations, customer.name, customer.totalOwed, currency);
    const url = buildWhatsAppUrl(customer.phone, msg);
    window.open(url, '_blank');
    showToast(t('customers.reminder_sent'), 'success', '📲');

    fetch('/api/referral', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channel: 'whatsapp_reminder' }),
    });
  };

  return (
    <AppShell>
      <Header
        title={t('customers.title')}
        right={
          <Button size="sm" onClick={() => setShowAddModal(true)}>
            + Add
          </Button>
        }
      />

      {/* Tabs */}
      <div className="flex gap-1 mx-4 mt-3 mb-3 bg-gray-100 rounded-2xl p-1">
        {(['debtors', 'all'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 h-9 rounded-xl text-sm font-semibold transition-all ${
              activeTab === tab ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
            }`}
          >
            {tab === 'debtors' ? `💸 ${t('customers.owe_you')}` : `👥 ${t('customers.all_customers')}`}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="px-4 mb-3">
        <Input
          placeholder={t('customers.search_placeholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          prefix={<span className="text-sm">🔍</span>}
        />
      </div>

      {/* Customer list */}
      <div className="px-4 flex flex-col gap-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 bg-gray-100 rounded-3xl animate-pulse" />
          ))
        ) : displayCustomers.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">
              {activeTab === 'debtors' ? '🎉' : '👥'}
            </p>
            <p className="text-gray-600 font-medium">
              {activeTab === 'debtors' ? t('customers.no_debtors') : t('customers.no_customers')}
            </p>
            <Button className="mt-4" onClick={() => setShowAddModal(true)}>
              {t('customers.add_customer')}
            </Button>
          </div>
        ) : (
          displayCustomers.map((customer) => (
            <CustomerCard
              key={customer.id}
              customer={customer}
              currency={currency}
              t={t}
              onReminder={() => handleSendReminder(customer)}
              onDelete={() => setDeleteTarget(customer)}
            />
          ))
        )}
      </div>

      {/* Add Customer Modal */}
      <Modal
        open={showAddModal}
        onClose={() => { setShowAddModal(false); setFormError(''); }}
        title={t('customers.add_customer')}
      >
        <div className="p-5 flex flex-col gap-4">
          <Input
            label={t('customers.name_label')}
            placeholder="e.g. Chukwudi Eze"
            value={newCustomer.name}
            onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
            error={formError}
            required
          />
          <Input
            label={t('customers.phone_label')}
            type="tel"
            placeholder="+2348012345678"
            value={newCustomer.phone}
            onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
            inputMode="tel"
          />
          <Input
            label={t('customers.note_label')}
            placeholder="Any notes..."
            value={newCustomer.note}
            onChange={(e) => setNewCustomer({ ...newCustomer, note: e.target.value })}
          />
          <Button size="lg" fullWidth loading={creating} onClick={handleAdd}>
            {t('customers.add_customer')}
          </Button>
        </div>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={t('customers.confirm_delete')}
        description={deleteTarget?.name}
        confirmLabel={t('customers.delete_customer')}
        loading={deleting}
      />
    </AppShell>
  );
}

function CustomerCard({
  customer, currency, t, onReminder, onDelete,
}: {
  customer: Customer;
  currency: string;
  t: (k: string) => string;
  onReminder: () => void;
  onDelete: () => void;
}) {
  const owes = customer.totalOwed > 0;
  return (
    <Link href={`/customers/${customer.id}`}>
      <div className="bg-white rounded-3xl border border-gray-100 p-4 active:scale-[0.98] transition-transform">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-brand-100 flex items-center justify-center text-lg font-bold text-brand-700">
              {customer.name[0].toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-gray-900 text-base leading-tight">{customer.name}</p>
              {customer.phone && (
                <p className="text-xs text-gray-400 mt-0.5">{customer.phone}</p>
              )}
            </div>
          </div>
          {owes && (
            <Badge variant="danger">
              {t('customers.total_owed')}
            </Badge>
          )}
        </div>

        {owes && (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">{t('customers.total_owed')}</p>
              <p className="text-xl font-black text-red-600">
                {formatMoney(customer.totalOwed, currency)}
              </p>
            </div>
            <div className="flex gap-2">
              {customer.phone && (
                <button
                  onClick={(e) => { e.preventDefault(); onReminder(); }}
                  className="flex items-center gap-1 h-9 px-3 rounded-xl bg-green-100 text-green-700 text-xs font-semibold hover:bg-green-200 transition-colors"
                >
                  📲 Remind
                </button>
              )}
            </div>
          </div>
        )}

        {!owes && customer.totalPaid > 0 && (
          <p className="text-sm text-gray-500">
            {t('customers.total_paid')}: <span className="text-green-600 font-semibold">{formatMoney(customer.totalPaid, currency)}</span>
          </p>
        )}
      </div>
    </Link>
  );
}
