"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { useDebtors } from "@/hooks/useDebtors";
import { formatCurrency, formatDate } from "@/lib/utils";
import { DebtorStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { WhatsAppReminder } from "./WhatsAppReminder";
import { Input } from "@/components/ui/Input";
import { MessageCircle, CheckCircle, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import toast from "react-hot-toast";
import type { DebtorEntry } from "@/types";

interface DebtorCardProps {
  debtor: DebtorEntry;
}

export function DebtorCard({ debtor }: DebtorCardProps) {
  const { t } = useLanguage();
  const { deleteDebtor, markPaid, updateDebtor } = useDebtors();

  const [expanded, setExpanded] = useState(false);
  const [showReminder, setShowReminder] = useState(false);
  const [showPartial, setShowPartial] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [partialAmount, setPartialAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const remaining = debtor.amount - debtor.amountPaid;
  const isOverdue = debtor.dueDate && new Date(debtor.dueDate) < new Date() && debtor.status !== "paid";

  async function handleMarkPaid() {
    try {
      setLoading(true);
      await markPaid(debtor.id);
      toast.success(`${debtor.name} marked as paid!`);
    } catch {
      toast.error(t("server_error"));
    } finally {
      setLoading(false);
    }
  }

  async function handlePartialPayment(e: React.FormEvent) {
    e.preventDefault();
    const paidNow = parseFloat(partialAmount);
    if (!paidNow || paidNow <= 0) return;

    const newAmountPaid = Math.min(debtor.amountPaid + paidNow, debtor.amount);
    const newStatus = newAmountPaid >= debtor.amount ? "paid" : "partial";

    try {
      setLoading(true);
      await updateDebtor(debtor.id, { amountPaid: newAmountPaid, status: newStatus });
      toast.success(`Payment of ${formatCurrency(paidNow)} recorded!`);
      setShowPartial(false);
      setPartialAmount("");
    } catch {
      toast.error(t("server_error"));
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    try {
      setLoading(true);
      await deleteDebtor(debtor.id);
      toast.success(t("debtor_deleted"));
    } catch {
      toast.error(t("server_error"));
    } finally {
      setLoading(false);
      setShowDelete(false);
    }
  }

  return (
    <>
      <div className={`rounded-2xl bg-white border shadow-sm overflow-hidden ${isOverdue ? "border-danger-200" : "border-gray-100"}`}>
        {/* Main row */}
        <button
          className="w-full flex items-center gap-3 p-4 text-left"
          onClick={() => setExpanded((v) => !v)}
        >
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center">
            <span className="text-brand-700 font-bold text-sm">
              {debtor.name.charAt(0).toUpperCase()}
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-semibold text-gray-900 truncate">{debtor.name}</p>
              <DebtorStatusBadge status={isOverdue ? "overdue" : debtor.status} />
            </div>
            {debtor.description && (
              <p className="text-xs text-gray-400 truncate mt-0.5">{debtor.description}</p>
            )}
          </div>

          <div className="text-right flex-shrink-0">
            <p className="font-bold text-danger-600 text-lg">{formatCurrency(remaining)}</p>
            {debtor.dueDate && (
              <p className={`text-xs ${isOverdue ? "text-danger-500" : "text-gray-400"}`}>
                {formatDate(debtor.dueDate)}
              </p>
            )}
          </div>

          {expanded ? <ChevronUp className="h-4 w-4 text-gray-400 flex-shrink-0" /> : <ChevronDown className="h-4 w-4 text-gray-400 flex-shrink-0" />}
        </button>

        {/* Expanded actions */}
        {expanded && (
          <div className="border-t border-gray-50 bg-gray-50 p-4">
            {debtor.amountPaid > 0 && (
              <div className="mb-3 flex justify-between text-sm text-gray-500">
                <span>Paid: {formatCurrency(debtor.amountPaid)}</span>
                <span>Remaining: {formatCurrency(remaining)}</span>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {debtor.status !== "paid" && (
                <>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={handleMarkPaid}
                    loading={loading}
                    leftIcon={<CheckCircle className="h-4 w-4" />}
                  >
                    {t("mark_paid")}
                  </Button>

                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setShowPartial(true)}
                  >
                    {t("mark_partial")}
                  </Button>
                </>
              )}

              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowReminder(true)}
                leftIcon={<MessageCircle className="h-4 w-4" />}
              >
                {t("send_reminder")}
              </Button>

              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowDelete(true)}
                leftIcon={<Trash2 className="h-4 w-4 text-danger-400" />}
                className="text-danger-500"
              >
                {t("delete")}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* WhatsApp Reminder Modal */}
      <Modal open={showReminder} onClose={() => setShowReminder(false)} title={t("whatsapp_reminder")}>
        <WhatsAppReminder debtor={debtor} onClose={() => setShowReminder(false)} />
      </Modal>

      {/* Partial Payment Modal */}
      <Modal open={showPartial} onClose={() => setShowPartial(false)} title={t("mark_partial")}>
        <form onSubmit={handlePartialPayment} className="flex flex-col gap-4">
          <p className="text-sm text-gray-500">
            {debtor.name} owes {formatCurrency(remaining)}
          </p>
          <Input
            label={t("partial_amount")}
            type="number"
            inputMode="decimal"
            placeholder="0"
            value={partialAmount}
            onChange={(e) => setPartialAmount(e.target.value)}
            required
          />
          <div className="flex gap-3">
            <Button variant="outline" fullWidth onClick={() => setShowPartial(false)} type="button">
              {t("cancel")}
            </Button>
            <Button fullWidth type="submit" loading={loading}>
              {t("save")}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal open={showDelete} onClose={() => setShowDelete(false)} title={t("delete_debtor")}>
        <p className="text-gray-600 mb-4">{t("confirm_delete")}</p>
        <p className="font-semibold text-gray-900 mb-6">{debtor.name}</p>
        <div className="flex gap-3">
          <Button variant="outline" fullWidth onClick={() => setShowDelete(false)}>
            {t("cancel")}
          </Button>
          <Button variant="danger" fullWidth loading={loading} onClick={handleDelete}>
            {t("delete")}
          </Button>
        </div>
      </Modal>
    </>
  );
}
