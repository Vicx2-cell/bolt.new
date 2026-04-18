"use client";

import React, { useState } from "react";
import { useLanguage } from "@/lib/language-context";
import { formatCurrency, buildWhatsAppUrl } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { Copy, MessageCircle, Check } from "lucide-react";
import toast from "react-hot-toast";
import type { DebtorEntry } from "@/types";

interface WhatsAppReminderProps {
  debtor: DebtorEntry;
  onClose: () => void;
}

export function WhatsAppReminder({ debtor, onClose }: WhatsAppReminderProps) {
  const { t } = useLanguage();

  const defaultMessage = t("reminder_template", {
    name: debtor.name,
    amount: formatCurrency(debtor.amount - debtor.amountPaid),
  });

  const [message, setMessage] = useState(defaultMessage);
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(message).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success(t("reminder_sent"));
    });
  }

  function handleOpenWhatsApp() {
    if (!debtor.phone) {
      toast.error("No phone number saved for this customer");
      return;
    }
    const url = buildWhatsAppUrl(debtor.phone, message);
    window.open(url, "_blank", "noopener,noreferrer");
    toast.success(t("reminder_sent"));
    onClose();
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl bg-brand-50 p-3 border border-brand-100">
        <p className="text-sm font-semibold text-brand-800">{debtor.name}</p>
        <p className="text-xs text-brand-600 mt-0.5">
          {t("debtor_amount")}: {formatCurrency(debtor.amount - debtor.amountPaid)}
        </p>
      </div>

      <Textarea
        label={t("custom_message")}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={5}
      />

      <div className="flex flex-col gap-2">
        <Button
          fullWidth
          size="lg"
          onClick={handleOpenWhatsApp}
          disabled={!debtor.phone}
          leftIcon={<MessageCircle className="h-5 w-5" />}
        >
          {t("send_via_whatsapp")}
        </Button>

        <Button
          variant="outline"
          fullWidth
          onClick={handleCopy}
          leftIcon={copied ? <Check className="h-4 w-4 text-brand-600" /> : <Copy className="h-4 w-4" />}
        >
          {copied ? "Copied!" : t("copy_message")}
        </Button>
      </div>

      {!debtor.phone && (
        <p className="text-xs text-danger-600 text-center">
          Add a phone number to this customer to send WhatsApp messages directly.
        </p>
      )}
    </div>
  );
}
