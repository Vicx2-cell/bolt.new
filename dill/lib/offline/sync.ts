"use client";

import { dbOps } from "./indexeddb";
import type { IncomeEntry, DebtorEntry } from "@/types";

export async function syncToServer(): Promise<{ synced: number; failed: number }> {
  const ops = await dbOps.getPendingOps();
  let synced = 0;
  let failed = 0;

  for (const op of ops) {
    try {
      if (op.store === "income") {
        await syncIncomeOp(op.type, op.data as IncomeEntry);
        await dbOps.markIncomeSynced((op.data as IncomeEntry).id);
      } else if (op.store === "debtors") {
        await syncDebtorOp(op.type, op.data as DebtorEntry);
        await dbOps.markDebtorSynced((op.data as DebtorEntry).id);
      }
      await dbOps.clearPendingOp(op.id);
      synced++;
    } catch {
      failed++;
    }
  }

  return { synced, failed };
}

async function syncIncomeOp(type: string, data: IncomeEntry): Promise<void> {
  if (type === "delete") {
    await fetch(`/api/income/${data.id}`, { method: "DELETE" });
    return;
  }
  await fetch("/api/income", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

async function syncDebtorOp(type: string, data: DebtorEntry): Promise<void> {
  if (type === "delete") {
    await fetch(`/api/debtors/${data.id}`, { method: "DELETE" });
    return;
  }
  const method = type === "create" ? "POST" : "PUT";
  const url = type === "create" ? "/api/debtors" : `/api/debtors/${data.id}`;
  await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function seedFromServer(): Promise<void> {
  try {
    const [incomeRes, debtorsRes] = await Promise.all([
      fetch("/api/income"),
      fetch("/api/debtors"),
    ]);

    if (incomeRes.ok) {
      const income: IncomeEntry[] = await incomeRes.json();
      for (const entry of income) {
        await dbOps.saveIncome({ ...entry, synced: true });
      }
    }

    if (debtorsRes.ok) {
      const debtors: DebtorEntry[] = await debtorsRes.json();
      for (const debtor of debtors) {
        await dbOps.saveDebtor({ ...debtor, synced: true });
      }
    }
  } catch {
    // Silent fail — offline seed is best-effort
  }
}
