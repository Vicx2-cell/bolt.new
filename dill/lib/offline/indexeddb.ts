"use client";

import { openDB, type IDBPDatabase } from "idb";
import type { IncomeEntry, DebtorEntry, ReminderEntry } from "@/types";

const DB_NAME = "dill_offline";
const DB_VERSION = 1;

type DillDB = {
  income: {
    key: string;
    value: IncomeEntry;
    indexes: { "by-date": string; "by-synced": number };
  };
  debtors: {
    key: string;
    value: DebtorEntry;
    indexes: { "by-status": string; "by-synced": number };
  };
  reminders: {
    key: string;
    value: ReminderEntry;
    indexes: { "by-debtor": string };
  };
  pending_ops: {
    key: string;
    value: PendingOperation;
    indexes: { "by-type": string };
  };
};

export interface PendingOperation {
  id: string;
  type: "create" | "update" | "delete";
  store: "income" | "debtors";
  data: IncomeEntry | DebtorEntry;
  timestamp: string;
}

let dbPromise: Promise<IDBPDatabase<DillDB>> | null = null;

function getDB(): Promise<IDBPDatabase<DillDB>> {
  if (!dbPromise) {
    dbPromise = openDB<DillDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Income store
        const incomeStore = db.createObjectStore("income", { keyPath: "id" });
        incomeStore.createIndex("by-date", "date");
        incomeStore.createIndex("by-synced", "synced");

        // Debtors store
        const debtorStore = db.createObjectStore("debtors", { keyPath: "id" });
        debtorStore.createIndex("by-status", "status");
        debtorStore.createIndex("by-synced", "synced");

        // Reminders store
        const reminderStore = db.createObjectStore("reminders", { keyPath: "id" });
        reminderStore.createIndex("by-debtor", "debtorId");

        // Pending ops
        const opsStore = db.createObjectStore("pending_ops", { keyPath: "id" });
        opsStore.createIndex("by-type", "type");
      },
    });
  }
  return dbPromise;
}

export const dbOps = {
  // ── Income ──────────────────────────────────────────────────────────
  async getAllIncome(): Promise<IncomeEntry[]> {
    const db = await getDB();
    return db.getAll("income");
  },

  async saveIncome(entry: IncomeEntry): Promise<void> {
    const db = await getDB();
    await db.put("income", entry);
    if (!entry.synced) {
      await this.queueOp({ store: "income", type: "create", data: entry });
    }
  },

  async deleteIncome(id: string): Promise<void> {
    const db = await getDB();
    const entry = await db.get("income", id);
    await db.delete("income", id);
    if (entry?.synced) {
      await this.queueOp({ store: "income", type: "delete", data: entry });
    }
  },

  async getUnsyncedIncome(): Promise<IncomeEntry[]> {
    const db = await getDB();
    return db.getAllFromIndex("income", "by-synced", 0 as unknown as number);
  },

  async markIncomeSynced(id: string): Promise<void> {
    const db = await getDB();
    const entry = await db.get("income", id);
    if (entry) await db.put("income", { ...entry, synced: true });
  },

  // ── Debtors ─────────────────────────────────────────────────────────
  async getAllDebtors(): Promise<DebtorEntry[]> {
    const db = await getDB();
    return db.getAll("debtors");
  },

  async saveDebtor(entry: DebtorEntry): Promise<void> {
    const db = await getDB();
    await db.put("debtors", entry);
    if (!entry.synced) {
      await this.queueOp({ store: "debtors", type: "create", data: entry });
    }
  },

  async deleteDebtor(id: string): Promise<void> {
    const db = await getDB();
    const entry = await db.get("debtors", id);
    await db.delete("debtors", id);
    if (entry?.synced) {
      await this.queueOp({ store: "debtors", type: "delete", data: entry });
    }
  },

  async getUnsyncedDebtors(): Promise<DebtorEntry[]> {
    const db = await getDB();
    return db.getAllFromIndex("debtors", "by-synced", 0 as unknown as number);
  },

  async markDebtorSynced(id: string): Promise<void> {
    const db = await getDB();
    const entry = await db.get("debtors", id);
    if (entry) await db.put("debtors", { ...entry, synced: true });
  },

  // ── Reminders ────────────────────────────────────────────────────────
  async saveReminder(entry: ReminderEntry): Promise<void> {
    const db = await getDB();
    await db.put("reminders", entry);
  },

  async getRemindersByDebtor(debtorId: string): Promise<ReminderEntry[]> {
    const db = await getDB();
    return db.getAllFromIndex("reminders", "by-debtor", debtorId);
  },

  // ── Pending Ops ──────────────────────────────────────────────────────
  async queueOp(op: Omit<PendingOperation, "id" | "timestamp">): Promise<void> {
    const db = await getDB();
    await db.put("pending_ops", {
      ...op,
      id: `op_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      timestamp: new Date().toISOString(),
    });
  },

  async getPendingOps(): Promise<PendingOperation[]> {
    const db = await getDB();
    return db.getAll("pending_ops");
  },

  async clearPendingOp(id: string): Promise<void> {
    const db = await getDB();
    await db.delete("pending_ops", id);
  },

  async getPendingCount(): Promise<number> {
    const db = await getDB();
    return (await db.count("pending_ops"));
  },
};
