'use client';

import { openDB, type IDBPDatabase } from 'idb';
import type { OfflineTransaction } from '@/types';
import { generateId } from './utils';

const DB_NAME = 'dill-offline';
const DB_VERSION = 1;
const STORE_TRANSACTIONS = 'offline_transactions';
const STORE_META = 'meta';

let dbInstance: IDBPDatabase | null = null;

async function getDB(): Promise<IDBPDatabase> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_TRANSACTIONS)) {
        const store = db.createObjectStore(STORE_TRANSACTIONS, { keyPath: 'id' });
        store.createIndex('synced', 'synced');
        store.createIndex('userId', 'userId');
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META);
      }
    },
  });

  return dbInstance;
}

export async function saveOfflineTransaction(
  tx: Omit<OfflineTransaction, 'id' | 'synced' | 'createdAt'>
): Promise<OfflineTransaction> {
  const db = await getDB();
  const record: OfflineTransaction = {
    ...tx,
    id: generateId(),
    synced: false,
    createdAt: new Date().toISOString(),
  };
  await db.put(STORE_TRANSACTIONS, record);
  return record;
}

export async function getPendingTransactions(userId: string): Promise<OfflineTransaction[]> {
  const db = await getDB();
  const all = await db.getAllFromIndex(STORE_TRANSACTIONS, 'synced', IDBKeyRange.only(false));
  return all.filter((t: OfflineTransaction) => t.userId === userId);
}

export async function markTransactionSynced(id: string): Promise<void> {
  const db = await getDB();
  const tx = await db.get(STORE_TRANSACTIONS, id);
  if (tx) {
    tx.synced = true;
    await db.put(STORE_TRANSACTIONS, tx);
  }
}

export async function deleteOfflineTransaction(id: string): Promise<void> {
  const db = await getDB();
  await db.delete(STORE_TRANSACTIONS, id);
}

export async function getAllOfflineTransactions(userId: string): Promise<OfflineTransaction[]> {
  const db = await getDB();
  const all = await db.getAllFromIndex(STORE_TRANSACTIONS, 'userId', IDBKeyRange.only(userId));
  return all;
}

export async function clearSyncedTransactions(): Promise<void> {
  const db = await getDB();
  const synced = await db.getAllFromIndex(STORE_TRANSACTIONS, 'synced', IDBKeyRange.only(true));
  const dbTx = db.transaction(STORE_TRANSACTIONS, 'readwrite');
  await Promise.all(synced.map((t: OfflineTransaction) => dbTx.store.delete(t.id)));
  await dbTx.done;
}

export async function saveMeta(key: string, value: unknown): Promise<void> {
  const db = await getDB();
  await db.put(STORE_META, value, key);
}

export async function getMeta<T>(key: string): Promise<T | undefined> {
  const db = await getDB();
  return db.get(STORE_META, key);
}

export function isOnline(): boolean {
  if (typeof navigator === 'undefined') return true;
  return navigator.onLine;
}

export async function syncPendingTransactions(userId: string): Promise<number> {
  if (!isOnline()) return 0;

  const pending = await getPendingTransactions(userId);
  if (pending.length === 0) return 0;

  let synced = 0;
  for (const tx of pending) {
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: tx.amount,
          currency: tx.currency,
          type: tx.type,
          note: tx.note,
          customerId: tx.customerId,
          isOffline: true,
          createdAt: tx.createdAt,
        }),
      });

      if (res.ok) {
        await markTransactionSynced(tx.id);
        synced++;
      }
    } catch {
      // Will retry on next sync
    }
  }

  return synced;
}
