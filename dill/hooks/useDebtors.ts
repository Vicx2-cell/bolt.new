"use client";

import { useState, useEffect, useCallback } from "react";
import { dbOps } from "@/lib/offline/indexeddb";
import type { DebtorEntry } from "@/types";

export function useDebtors() {
  const [debtors, setDebtors] = useState<DebtorEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDebtors = useCallback(async () => {
    try {
      setLoading(true);
      const data = await dbOps.getAllDebtors();
      setDebtors(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load debtors");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDebtors();
  }, [loadDebtors]);

  const addDebtor = useCallback(async (entry: Omit<DebtorEntry, "id" | "createdAt" | "synced">) => {
    const newEntry: DebtorEntry = {
      ...entry,
      id: `local_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      createdAt: new Date().toISOString(),
      synced: false,
    };
    await dbOps.saveDebtor(newEntry);
    setDebtors((prev) => [newEntry, ...prev]);
    return newEntry;
  }, []);

  const updateDebtor = useCallback(async (id: string, updates: Partial<DebtorEntry>) => {
    const existing = debtors.find((d) => d.id === id);
    if (!existing) return;
    const updated = { ...existing, ...updates, synced: false };
    await dbOps.saveDebtor(updated);
    setDebtors((prev) => prev.map((d) => (d.id === id ? updated : d)));
  }, [debtors]);

  const deleteDebtor = useCallback(async (id: string) => {
    await dbOps.deleteDebtor(id);
    setDebtors((prev) => prev.filter((d) => d.id !== id));
  }, []);

  const markPaid = useCallback(async (id: string) => {
    const debtor = debtors.find((d) => d.id === id);
    if (!debtor) return;
    await updateDebtor(id, { status: "paid", amountPaid: debtor.amount });
  }, [debtors, updateDebtor]);

  const totalOwed = debtors
    .filter((d) => d.status !== "paid")
    .reduce((sum, d) => sum + (d.amount - d.amountPaid), 0);

  return { debtors, loading, error, addDebtor, updateDebtor, deleteDebtor, markPaid, reload: loadDebtors, totalOwed };
}
