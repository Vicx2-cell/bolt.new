"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { useIncome } from "@/hooks/useIncome";
import { formatCurrency, formatDate } from "@/lib/utils";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Trash2, TrendingUp } from "lucide-react";
import toast from "react-hot-toast";
import type { IncomeEntry } from "@/types";

const PAYMENT_MODE_ICONS: Record<string, string> = {
  cash: "💵",
  transfer: "🏦",
  paystack: "💳",
  pos: "🖱️",
  other: "💰",
};

export function IncomeList() {
  const { t } = useLanguage();
  const { income, loading, deleteIncome } = useIncome();
  const [deleteTarget, setDeleteTarget] = useState<IncomeEntry | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteIncome(deleteTarget.id);
      toast.success(t("income_deleted"));
      setDeleteTarget(null);
    } catch {
      toast.error(t("server_error"));
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 rounded-2xl bg-gray-100 animate-pulse" />
        ))}
      </div>
    );
  }

  if (income.length === 0) {
    return (
      <EmptyState
        icon={<TrendingUp />}
        title={t("no_income")}
        description={t("add_first_income")}
      />
    );
  }

  // Group by date
  const grouped: Record<string, IncomeEntry[]> = {};
  for (const entry of income) {
    const dateKey = new Date(entry.date).toDateString();
    if (!grouped[dateKey]) grouped[dateKey] = [];
    grouped[dateKey].push(entry);
  }

  return (
    <>
      <div className="space-y-4">
        {Object.entries(grouped).map(([dateKey, entries]) => {
          const dayTotal = entries.reduce((s, e) => s + e.amount, 0);
          return (
            <div key={dateKey}>
              <div className="flex items-center justify-between mb-2 px-1">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  {formatDate(entries[0].date)}
                </span>
                <span className="text-sm font-bold text-brand-600">
                  {formatCurrency(dayTotal)}
                </span>
              </div>
              <div className="space-y-2">
                {entries.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center gap-3 rounded-2xl bg-white border border-gray-100 shadow-sm p-4"
                  >
                    <div className="text-2xl">{PAYMENT_MODE_ICONS[entry.paymentMode] ?? "💰"}</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 truncate">{entry.description}</p>
                      <p className="text-xs text-gray-400 capitalize">{entry.category}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-brand-600 text-lg">
                        {formatCurrency(entry.amount)}
                      </span>
                      <button
                        onClick={() => setDeleteTarget(entry)}
                        className="p-1.5 rounded-full text-gray-300 hover:text-danger-500 hover:bg-danger-50 transition-colors"
                        aria-label={t("delete_income")}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title={t("delete_income")}
      >
        <p className="text-gray-600 mb-4">{t("confirm_delete")}</p>
        {deleteTarget && (
          <p className="font-semibold text-gray-900 mb-6">{deleteTarget.description} — {formatCurrency(deleteTarget.amount)}</p>
        )}
        <div className="flex gap-3">
          <Button variant="outline" fullWidth onClick={() => setDeleteTarget(null)}>
            {t("cancel")}
          </Button>
          <Button variant="danger" fullWidth loading={deleting} onClick={handleDelete}>
            {t("delete")}
          </Button>
        </div>
      </Modal>
    </>
  );
}
