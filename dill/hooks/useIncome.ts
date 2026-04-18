"use client";

import { useState, useEffect, useCallback } from "react";
import { dbOps } from "@/lib/offline/indexeddb";
import type { IncomeEntry } from "@/types";

export function useIncome() {
  const [income, setIncome] = useState<IncomeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadIncome = useCallback(async () => {
    try {
      setLoading(true);
      const data = await dbOps.getAllIncome();
      setIncome(data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load income");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadIncome();
  }, [loadIncome]);

  const addIncome = useCallback(async (entry: Omit<IncomeEntry, "id" | "createdAt" | "synced">) => {
    const newEntry: IncomeEntry = {
      ...entry,
      id: `local_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      createdAt: new Date().toISOString(),
      synced: false,
    };
    await dbOps.saveIncome(newEntry);
    setIncome((prev) => [newEntry, ...prev]);
    return newEntry;
  }, []);

  const deleteIncome = useCallback(async (id: string) => {
    await dbOps.deleteIncome(id);
    setIncome((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const todayTotal = income
    .filter((e) => {
      const today = new Date();
      const d = new Date(e.date);
      return (
        d.getDate() === today.getDate() &&
        d.getMonth() === today.getMonth() &&
        d.getFullYear() === today.getFullYear()
      );
    })
    .reduce((sum, e) => sum + e.amount, 0);

  return { income, loading, error, addIncome, deleteIncome, reload: loadIncome, todayTotal };
}
