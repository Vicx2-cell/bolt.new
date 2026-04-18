"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { useIncome } from "@/hooks/useIncome";
import { incomeSchema } from "@/lib/validations/income";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { DollarSign } from "lucide-react";
import toast from "react-hot-toast";

const CATEGORIES = [
  { value: "general",   labelKey: "cat_general"  },
  { value: "sales",     labelKey: "cat_sales"    },
  { value: "services",  labelKey: "cat_services" },
  { value: "food",      labelKey: "cat_food"     },
  { value: "transport", labelKey: "cat_transport"},
  { value: "other",     labelKey: "cat_other"    },
] as const;

const PAYMENT_MODES = [
  { value: "cash",      labelKey: "mode_cash"     },
  { value: "transfer",  labelKey: "mode_transfer" },
  { value: "paystack",  labelKey: "mode_paystack" },
  { value: "pos",       labelKey: "mode_pos"      },
  { value: "other",     labelKey: "mode_other"    },
] as const;

interface IncomeFormProps {
  onSuccess?: () => void;
}

export function IncomeForm({ onSuccess }: IncomeFormProps) {
  const { t } = useLanguage();
  const { addIncome } = useIncome();

  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("general");
  const [paymentMode, setPaymentMode] = useState("cash");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});

    const parsed = incomeSchema.safeParse({
      amount: parseFloat(amount),
      description,
      category,
      paymentMode,
      date: new Date().toISOString(),
    });

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as string;
        fieldErrors[field] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    try {
      setLoading(true);
      await addIncome(parsed.data);
      toast.success(t("income_saved"));
      setAmount("");
      setDescription("");
      setCategory("general");
      setPaymentMode("cash");
      onSuccess?.();
    } catch {
      toast.error(t("server_error"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* Amount — hero field, extra large */}
      <div>
        <label className="text-sm font-medium text-gray-700 mb-1 block">
          {t("income_amount")} <span className="text-danger-500">*</span>
        </label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg font-semibold">₦</span>
          <input
            type="number"
            inputMode="decimal"
            placeholder="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-2xl border border-gray-300 bg-white pl-9 pr-4 py-4 text-2xl font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
            required
          />
        </div>
        {errors.amount && <p className="text-xs text-danger-600 mt-1">{errors.amount}</p>}
      </div>

      <Input
        label={t("income_description")}
        placeholder="e.g. Sold 3 bags of rice"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        error={errors.description}
        required
        leftAddon={<DollarSign className="h-4 w-4" />}
      />

      <Select
        label={t("income_category")}
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        options={CATEGORIES.map((c) => ({ value: c.value, label: t(c.labelKey) }))}
      />

      <Select
        label={t("payment_mode")}
        value={paymentMode}
        onChange={(e) => setPaymentMode(e.target.value)}
        options={PAYMENT_MODES.map((m) => ({ value: m.value, label: t(m.labelKey) }))}
      />

      <Button type="submit" fullWidth size="lg" loading={loading}>
        {t("save_income")}
      </Button>
    </form>
  );
}
