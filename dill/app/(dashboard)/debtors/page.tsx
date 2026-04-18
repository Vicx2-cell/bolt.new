"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { useDebtors } from "@/hooks/useDebtors";
import { Header } from "@/components/layout/Header";
import { DebtorList } from "@/components/debtors/DebtorList";
import { DebtorForm } from "@/components/debtors/DebtorForm";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { StatCard } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";
import { Plus, Users } from "lucide-react";

export default function DebtorsPage() {
  const { t } = useLanguage();
  const { debtors, totalOwed } = useDebtors();
  const [showModal, setShowModal] = useState(false);

  const overdueCount = debtors.filter(
    (d) => d.dueDate && new Date(d.dueDate) < new Date() && d.status !== "paid"
  ).length;

  return (
    <>
      <Header
        title={t("debtors")}
        showBack
        backHref="/"
        rightAction={
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowModal(true)}
            leftIcon={<Plus className="h-4 w-4 text-white" />}
            className="text-white hover:bg-white/20"
          >
            {t("add_debtor")}
          </Button>
        }
      />

      <div className="page-content px-4 space-y-5">
        {/* Stats row */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            label={t("total_owed")}
            value={formatCurrency(totalOwed)}
            icon={<Users className="h-5 w-5" />}
            color="orange"
          />
          {overdueCount > 0 ? (
            <StatCard
              label={t("overdue")}
              value={String(overdueCount)}
              color="red"
            />
          ) : (
            <StatCard
              label={t("total_debtors")}
              value={String(debtors.filter((d) => d.status !== "paid").length)}
              color="blue"
            />
          )}
        </div>

        <DebtorList />
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title={t("add_debtor")}>
        <DebtorForm onSuccess={() => setShowModal(false)} />
      </Modal>
    </>
  );
}
