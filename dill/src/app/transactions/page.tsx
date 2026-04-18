'use client';

import { useEffect, useState, useCallback } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { Header } from '@/components/layout/Header';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import { useI18n, useCurrency } from '@/hooks/useI18n';
import { formatMoney } from '@/lib/currencies';
import { formatDate, formatRelativeTime } from '@/lib/utils';
import type { TransactionWithCustomer } from '@/types';

type Period = 'today' | 'week' | 'month' | 'all';
type TxType = 'all' | 'INCOME' | 'EXPENSE' | 'DEBT_CREATED' | 'DEBT_PAID';

const PERIODS: { value: Period; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'all', label: 'All' },
];

export default function TransactionsPage() {
  const { t } = useI18n();
  const currency = useCurrency();
  const { showToast } = useToast();
  const [transactions, setTransactions] = useState<TransactionWithCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<Period>('today');
  const [typeFilter, setTypeFilter] = useState<TxType>('all');
  const [showImport, setShowImport] = useState(false);
  const [smsText, setSmsText] = useState('');
  const [parsing, setParsing] = useState(false);
  const [parsedResult, setParsedResult] = useState<{ sourceId: string; parsed: any } | null>(null);
  const [approving, setApproving] = useState(false);
  const [total, setTotal] = useState(0);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('period', period);
      if (typeFilter !== 'all') params.set('type', typeFilter);
      const res = await fetch(`/api/transactions?${params}`);
      const data = await res.json();
      if (data.success) {
        setTransactions(data.data.items);
        setTotal(data.data.total);
      }
    } finally {
      setLoading(false);
    }
  }, [period, typeFilter]);

  useEffect(() => { loadTransactions(); }, [loadTransactions]);

  const handleDelete = async (id: string) => {
    await fetch(`/api/transactions?id=${id}`, { method: 'DELETE' });
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    showToast('Deleted', 'info');
  };

  const handleParseSMS = async () => {
    if (!smsText.trim()) return;
    setParsing(true);
    try {
      const res = await fetch('/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sourceType: 'PASTE', rawContent: smsText }),
      });
      const data = await res.json();
      if (data.success) {
        setParsedResult(data.data);
        if (!data.data.parsed) {
          showToast(t('import.no_parse'), 'error');
        }
      }
    } finally {
      setParsing(false);
    }
  };

  const handleApproveImport = async () => {
    if (!parsedResult?.sourceId || !parsedResult?.parsed) return;
    setApproving(true);
    try {
      const res = await fetch('/api/import', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceId: parsedResult.sourceId,
          action: 'approve',
          amount: parsedResult.parsed.amount,
          currency: parsedResult.parsed.currency,
          type: parsedResult.parsed.type === 'credit' ? 'INCOME' : 'EXPENSE',
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('Transaction imported! ✅', 'success');
        setShowImport(false);
        setSmsText('');
        setParsedResult(null);
        loadTransactions();
      }
    } finally {
      setApproving(false);
    }
  };

  const incomeTotal = transactions
    .filter((t) => t.type === 'INCOME' || t.type === 'DEBT_PAID')
    .reduce((s, t) => s + t.amount, 0);

  return (
    <AppShell>
      <Header
        title={t('transactions.title')}
        right={
          <button onClick={() => setShowImport(true)} className="text-brand-600 text-sm font-semibold">
            Import
          </button>
        }
      />

      {/* Period filter */}
      <div className="flex gap-2 px-4 mt-3 mb-2 no-scrollbar overflow-x-auto">
        {PERIODS.map((p) => (
          <button
            key={p.value}
            onClick={() => setPeriod(p.value)}
            className={`flex-shrink-0 h-9 px-4 rounded-xl text-sm font-semibold transition-all ${
              period === p.value ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Type filter */}
      <div className="flex gap-2 px-4 mb-3 no-scrollbar overflow-x-auto">
        {(['all', 'INCOME', 'EXPENSE', 'DEBT_CREATED'] as TxType[]).map((type) => (
          <button
            key={type}
            onClick={() => setTypeFilter(type)}
            className={`flex-shrink-0 h-8 px-3 rounded-xl text-xs font-semibold transition-all ${
              typeFilter === type ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {type === 'all' ? t('transactions.all') : type === 'INCOME' ? '💰 ' + t('transactions.income') : type === 'EXPENSE' ? '💸 ' + t('transactions.expenses') : '📋 ' + t('transactions.debts')}
          </button>
        ))}
      </div>

      {/* Summary strip */}
      {!loading && transactions.length > 0 && (
        <div className="mx-4 mb-3 bg-white rounded-2xl border border-gray-100 p-3 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500">{transactions.length} transactions</p>
            <p className="text-lg font-black text-green-600">{formatMoney(incomeTotal, currency)}</p>
          </div>
          <span className="text-xs text-gray-400">income</span>
        </div>
      )}

      {/* Transaction list */}
      <div className="px-4 flex flex-col gap-2 pb-4">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-16 bg-gray-100 rounded-2xl animate-pulse" />
          ))
        ) : transactions.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">📭</p>
            <p className="text-gray-500 font-medium">{t('transactions.no_transactions')}</p>
          </div>
        ) : (
          transactions.map((tx) => (
            <TransactionRow key={tx.id} tx={tx} currency={currency} onDelete={handleDelete} />
          ))
        )}
      </div>

      {/* SMS Import Modal */}
      <Modal open={showImport} onClose={() => { setShowImport(false); setSmsText(''); setParsedResult(null); }} title={t('import.title')}>
        <div className="p-5 flex flex-col gap-4">
          <p className="text-sm text-gray-600 bg-yellow-50 border border-yellow-200 rounded-2xl p-3">
            ⚠️ {t('import.confirm_note')}
          </p>

          {!parsedResult?.parsed ? (
            <>
              <Textarea
                label={t('import.paste_label')}
                placeholder={t('import.paste_placeholder')}
                value={smsText}
                onChange={(e) => setSmsText(e.target.value)}
                rows={5}
              />
              <Button size="lg" fullWidth loading={parsing} onClick={handleParseSMS}>
                {t('import.parse_button')}
              </Button>
            </>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="bg-green-50 border border-green-200 rounded-2xl p-4">
                <p className="text-sm font-semibold text-gray-700 mb-2">✅ Transaction detected:</p>
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">{t('import.parsed_amount')}</span>
                    <span className="font-bold text-green-700">{formatMoney(parsedResult.parsed.amount, parsedResult.parsed.currency)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">{t('import.parsed_type')}</span>
                    <span className="font-bold capitalize">{parsedResult.parsed.type}</span>
                  </div>
                  {parsedResult.parsed.sender && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">{t('import.parsed_sender')}</span>
                      <span className="font-bold">{parsedResult.parsed.sender}</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" className="flex-1" onClick={() => { setParsedResult(null); setSmsText(''); }}>
                  {t('import.reject_button')}
                </Button>
                <Button className="flex-1" loading={approving} onClick={handleApproveImport}>
                  {t('import.confirm_button')}
                </Button>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </AppShell>
  );
}

function TransactionRow({
  tx, currency, onDelete,
}: {
  tx: TransactionWithCustomer;
  currency: string;
  onDelete: (id: string) => void;
}) {
  const [showActions, setShowActions] = useState(false);
  const isPositive = tx.type === 'INCOME' || tx.type === 'DEBT_PAID';

  const typeEmoji = { INCOME: '💰', EXPENSE: '💸', DEBT_CREATED: '📋', DEBT_PAID: '✅' }[tx.type] ?? '💳';

  return (
    <div
      className="flex items-center justify-between bg-white rounded-2xl p-3 border border-gray-100 active:bg-gray-50 transition-colors"
      onClick={() => setShowActions(true)}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${
          isPositive ? 'bg-green-100' : 'bg-red-100'
        }`}>
          {typeEmoji}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate">
            {tx.customer?.name ?? tx.note ?? (isPositive ? 'Income' : 'Expense')}
          </p>
          <p className="text-xs text-gray-400">{formatRelativeTime(tx.createdAt)}</p>
        </div>
      </div>
      <div className="text-right flex-shrink-0">
        <p className={`font-bold text-base ${isPositive ? 'text-green-600' : 'text-red-500'}`}>
          {isPositive ? '+' : '-'}{formatMoney(tx.amount, tx.currency)}
        </p>
      </div>

      {showActions && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          onClick={(e) => { e.stopPropagation(); setShowActions(false); }}
        >
          <div className="absolute inset-0 bg-black/30" />
          <div className="relative z-10 bg-white w-full max-w-lg rounded-t-3xl p-5 flex flex-col gap-3">
            <p className="text-center text-gray-500 text-xs mb-1">{formatDate(tx.createdAt)}</p>
            <div className="text-center mb-2">
              <p className="text-2xl font-black">{formatMoney(tx.amount, tx.currency)}</p>
              {tx.note && <p className="text-sm text-gray-500 mt-1">{tx.note}</p>}
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(tx.id); setShowActions(false); }}
              className="h-12 rounded-2xl bg-red-50 text-red-600 font-semibold text-sm"
            >
              🗑️ Delete Transaction
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setShowActions(false); }}
              className="h-12 rounded-2xl bg-gray-100 text-gray-700 font-semibold text-sm"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
