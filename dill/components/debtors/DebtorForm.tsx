"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { useDebtors } from "@/hooks/useDebtors";
import { debtorSchema } from "@/lib/validations/debtor";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { User, Phone } from "lucide-react";
import toast from "react-hot-toast";

interface DebtorFormProps {
  onSuccess?: () => void;
}

export function DebtorForm({ onSuccess }: DebtorFormProps) {
  const { t } = useLanguage();
  const { addDebtor } = useDebtors();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});

    const parsed = debtorSchema.safeParse({
      name,
      phone: phone || undefined,
      amount: parseFloat(amount),
      amountPaid: 0,
      description: description || undefined,
      dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
      status: "pending",
    });

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        fieldErrors[issue.path[0] as string] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    try {
      setLoading(true);
      await addDebtor(parsed.data);
      toast.success(t("debtor_saved"));
      setName("");
      setPhone("");
      setAmount("");
      setDescription("");
      setDueDate("");
      onSuccess?.();
    } catch {
      toast.error(t("server_error"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input
        label={t("debtor_name")}
        placeholder="e.g. Mama Tunde"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={errors.name}
        required
        leftAddon={<User className="h-4 w-4" />}
      />

      <Input
        label={t("debtor_phone")}
        type="tel"
        inputMode="numeric"
        placeholder="e.g. 08012345678"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        error={errors.phone}
        leftAddon={<Phone className="h-4 w-4" />}
      />

      <div>
        <label className="text-sm font-medium text-gray-700 mb-1 block">
          {t("debtor_amount")} <span className="text-danger-500">*</span>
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
        label={t("debtor_description")}
        placeholder="e.g. Goods bought on credit"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        error={errors.description}
      />

      <Input
        label={t("debtor_due_date")}
        type="date"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
        min={new Date().toISOString().split("T")[0]}
      />

      <Button type="submit" fullWidth size="lg" loading={loading}>
        {t("save_debtor")}
      </Button>
    </form>
  );
}
