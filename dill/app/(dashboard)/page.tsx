"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/lib/language-context";
import { useIncome } from "@/hooks/useIncome";
import { useDebtors } from "@/hooks/useDebtors";
import { Header } from "@/components/layout/Header";
import { DailySummary } from "@/components/income/DailySummary";
import { StatCard } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { IncomeForm } from "@/components/income/IncomeForm";
import { DebtorForm } from "@/components/debtors/DebtorForm";
import { formatCurrency, greetingByTime, formatDate } from "@/lib/utils";
import { seedFromServer } from "@/lib/offline/sync";
import { Plus, Users, TrendingUp } from "lucide-react";
import Link from "next/link";
import type { IncomeEntry } from "@/types";

export default function DashboardPage() {
  const { t } = useLanguage();
  const { income, todayTotal } = useIncome();
  const { debtors, totalOwed } = useDebtors();
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [showDebtorModal, setShowDebtorModal] = useState(false);

  // Seed local DB from server on first load
  useEffect(() => {
    seedFromServer();
  }, []);

  const greeting = t(greetingByTime());

  const recentIncome: IncomeEntry[] = income.slice(0, 5);

  const pendingDebtors = debtors.filter((d) => d.status !== "paid");

  return (
    <>
      <Header />

      <div className="page-content px-4 space-y-6">
        {/* Greeting */}
        <div className="pt-2">
          <p className="text-gray-500 text-sm">{greeting} 👋</p>
          <h1 className="text-2xl font-bold text-gray-900 mt-0.5">
            {t("today_money")}
          </h1>
          <p className="text-4xl font-extrabold text-brand-600 mt-1">
            {formatCurrency(todayTotal)}
          </p>
        </div>

        {/* Summary cards */}
        <DailySummary />

        {/* Total owed */}
        {totalOwed > 0 && (
          <StatCard
            label={t("total_owed")}
            value={formatCurrency(totalOwed)}
            icon={<Users className="h-5 w-5" />}
            color="orange"
          />
        )}

        {/* Quick actions */}
        <div>
          <h2 className="text-base font-bold text-gray-700 mb-3">{t("quick_add")}</h2>
          <div className="grid grid-cols-2 gap-3">
            <Button
              fullWidth
              size="lg"
              onClick={() => setShowIncomeModal(true)}
              leftIcon={<Plus className="h-5 w-5" />}
            >
              {t("add_income")}
            </Button>
            <Button
              fullWidth
              size="lg"
              variant="secondary"
              onClick={() => setShowDebtorModal(true)}
              leftIcon={<Users className="h-5 w-5" />}
            >
              {t("add_debtor")}
            </Button>
          </div>
        </div>

        {/* Recent income */}
        {recentIncome.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-gray-700">{t("recent_transactions")}</h2>
              <Link href="/income" className="text-sm text-brand-600 font-medium">
                {t("view_all")}
              </Link>
            </div>
            <div className="space-y-2">
              {recentIncome.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center gap-3 rounded-2xl bg-white border border-gray-100 shadow-sm p-3"
                >
                  <div className="flex-shrink-0 w-9 h-9 rounded-full bg-brand-50 flex items-center justify-center">
                    <TrendingUp className="h-4 w-4 text-brand-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{entry.description}</p>
                    <p className="text-xs text-gray-400">{formatDate(entry.date)}</p>
                  </div>
                  <span className="font-bold text-brand-600">{formatCurrency(entry.amount)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pending debtors preview */}
        {pendingDebtors.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-gray-700">{t("debtors_title")}</h2>
              <Link href="/debtors" className="text-sm text-brand-600 font-medium">
                {t("view_all")}
              </Link>
            </div>
            <div className="space-y-2">
              {pendingDebtors.slice(0, 3).map((debtor) => (
                <div
                  key={debtor.id}
                  className="flex items-center gap-3 rounded-2xl bg-white border border-gray-100 shadow-sm p-3"
                >
                  <div className="flex-shrink-0 w-9 h-9 rounded-full bg-accent-50 flex items-center justify-center">
                    <span className="font-bold text-accent-600 text-sm">
                      {debtor.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{debtor.name}</p>
                    <p className="text-xs text-gray-400">
                      {debtor.dueDate ? formatDate(debtor.dueDate) : t("pending")}
                    </p>
                  </div>
                  <span className="font-bold text-danger-500">
                    {formatCurrency(debtor.amount - debtor.amountPaid)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Quick-add modals */}
      <Modal open={showIncomeModal} onClose={() => setShowIncomeModal(false)} title={t("add_income")}>
        <IncomeForm onSuccess={() => setShowIncomeModal(false)} />
      </Modal>

      <Modal open={showDebtorModal} onClose={() => setShowDebtorModal(false)} title={t("add_debtor")}>
        <DebtorForm onSuccess={() => setShowDebtorModal(false)} />
      </Modal>
    </>
  );
}
