"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { useDebtors } from "@/hooks/useDebtors";
import { DebtorCard } from "./DebtorCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Users } from "lucide-react";

type FilterStatus = "all" | "pending" | "partial" | "paid" | "overdue";

export function DebtorList() {
  const { t } = useLanguage();
  const { debtors, loading } = useDebtors();
  const [filter, setFilter] = useState<FilterStatus>("all");

  const filters: { key: FilterStatus; label: string }[] = [
    { key: "all",     label: "All" },
    { key: "pending", label: t("pending") },
    { key: "partial", label: t("partial") },
    { key: "overdue", label: t("overdue") },
    { key: "paid",    label: t("paid") },
  ];

  const filtered = debtors.filter((d) => {
    if (filter === "all") return true;
    if (filter === "overdue") {
      return d.dueDate && new Date(d.dueDate) < new Date() && d.status !== "paid";
    }
    return d.status === filter;
  });

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 rounded-2xl bg-gray-100 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {filters.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`flex-shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
              filter === key
                ? "bg-brand-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users />}
          title={filter === "all" ? t("no_debtors") : `No ${filter} debtors`}
          description={filter === "all" ? t("all_clear") : undefined}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((debtor) => (
            <DebtorCard key={debtor.id} debtor={debtor} />
          ))}
        </div>
      )}
    </div>
  );
}
