"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { Header } from "@/components/layout/Header";
import { IncomeList } from "@/components/income/IncomeList";
import { DailySummary } from "@/components/income/DailySummary";
import { IncomeForm } from "@/components/income/IncomeForm";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Plus } from "lucide-react";

export default function IncomePage() {
  const { t } = useLanguage();
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <Header
        title={t("income")}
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
            {t("add_income")}
          </Button>
        }
      />

      <div className="page-content px-4 space-y-6">
        <DailySummary />
        <IncomeList />
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title={t("add_income")}>
        <IncomeForm onSuccess={() => setShowModal(false)} />
      </Modal>
    </>
  );
}
