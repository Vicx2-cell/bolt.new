import React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "success" | "warning" | "danger" | "info" | "neutral";

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  success: "bg-brand-100 text-brand-700",
  warning: "bg-accent-100 text-accent-700",
  danger:  "bg-danger-100 text-danger-700",
  info:    "bg-blue-100 text-blue-700",
  neutral: "bg-gray-100 text-gray-600",
};

export function Badge({ variant = "neutral", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        variantClasses[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function DebtorStatusBadge({ status }: { status: string }) {
  const map: Record<string, { variant: BadgeVariant; label: string }> = {
    pending: { variant: "warning", label: "Pending" },
    partial: { variant: "info",    label: "Part Paid" },
    paid:    { variant: "success", label: "Paid" },
    overdue: { variant: "danger",  label: "Overdue" },
  };
  const { variant, label } = map[status] ?? { variant: "neutral", label: status };
  return <Badge variant={variant}>{label}</Badge>;
}
