'use client';

import { useState, useCallback } from 'react';
import type { TransactionWithCustomer } from '@/types';

type TransactionFilter = {
  type?: string;
  period?: 'today' | 'week' | 'month' | 'all';
  customerId?: string;
};

export function useTransactions() {
  const [transactions, setTransactions] = useState<TransactionWithCustomer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch_ = useCallback(async (filter?: TransactionFilter) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filter?.type) params.set('type', filter.type);
      if (filter?.period) params.set('period', filter.period);
      if (filter?.customerId) params.set('customerId', filter.customerId);

      const res = await fetch(`/api/transactions?${params}`);
      if (!res.ok) throw new Error('Failed to load transactions');
      const data = await res.json();
      setTransactions(data.data?.items ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error');
    } finally {
      setLoading(false);
    }
  }, []);

  const create = useCallback(async (input: {
    amount: number;
    currency: string;
    type: string;
    note?: string;
    customerId?: string;
  }) => {
    const res = await fetch('/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error ?? 'Failed to create transaction');
    }
    const data = await res.json();
    return data.data as TransactionWithCustomer;
  }, []);

  const remove = useCallback(async (id: string) => {
    const res = await fetch(`/api/transactions?id=${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete');
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { transactions, loading, error, fetch: fetch_, create, remove };
}
