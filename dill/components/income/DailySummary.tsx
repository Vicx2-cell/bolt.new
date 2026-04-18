"use client";

import React from "react";
import { useLanguage } from "@/lib/language-context";
import { useIncome } from "@/hooks/useIncome";
import { formatCurrency } from "@/lib/utils";
import { StatCard } from "@/components/ui/Card";
import { TrendingUp, Calendar } from "lucide-react";

export function DailySummary() {
  const { t } = useLanguage();
  const { income, todayTotal } = useIncome();

  const weekTotal = income
    .filter((e) => {
      const d = new Date(e.date);
      const now = new Date();
      const diff = now.getTime() - d.getTime();
      return diff <= 7 * 24 * 60 * 60 * 1000;
    })
    .reduce((s, e) => s + e.amount, 0);

  const monthTotal = income
    .filter((e) => {
      const d = new Date(e.date);
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((s, e) => s + e.amount, 0);

  return (
    <div className="grid grid-cols-2 gap-3">
      <StatCard
        label={t("today_income")}
        value={formatCurrency(todayTotal)}
        icon={<TrendingUp className="h-5 w-5" />}
        color="green"
        className="col-span-2"
      />
      <StatCard
        label={t("this_week")}
        value={formatCurrency(weekTotal)}
        icon={<Calendar className="h-4 w-4" />}
        color="blue"
      />
      <StatCard
        label={t("this_month")}
        value={formatCurrency(monthTotal)}
        icon={<Calendar className="h-4 w-4" />}
        color="orange"
      />
    </div>
  );
}
