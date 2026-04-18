'use client';

import { useState, useCallback } from 'react';
import type { Customer } from '@/types';

export function useCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch_ = useCallback(async (search?: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search) params.set('q', search);
      const res = await fetch(`/api/customers?${params}`);
      if (!res.ok) throw new Error('Failed to load customers');
      const data = await res.json();
      setCustomers(data.data?.items ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error');
    } finally {
      setLoading(false);
    }
  }, []);

  const create = useCallback(async (input: {
    name: string;
    phone?: string;
    email?: string;
    note?: string;
  }) => {
    const res = await fetch('/api/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error ?? 'Failed to create customer');
    }
    const data = await res.json();
    const newCustomer = data.data as Customer;
    setCustomers((prev) => [newCustomer, ...prev]);
    return newCustomer;
  }, []);

  const update = useCallback(async (id: string, input: Partial<{
    name: string;
    phone: string;
    note: string;
  }>) => {
    const res = await fetch(`/api/customers/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (!res.ok) throw new Error('Failed to update customer');
    const data = await res.json();
    const updated = data.data as Customer;
    setCustomers((prev) => prev.map((c) => (c.id === id ? updated : c)));
    return updated;
  }, []);

  const remove = useCallback(async (id: string) => {
    const res = await fetch(`/api/customers/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete customer');
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  }, []);

  return { customers, loading, error, fetch: fetch_, create, update, remove };
}
