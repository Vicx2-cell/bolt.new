import React from "react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: "none" | "sm" | "md" | "lg";
  shadow?: boolean;
}

const paddingClasses = {
  none: "",
  sm: "p-3",
  md: "p-4",
  lg: "p-6",
};

export function Card({ padding = "md", shadow = true, className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-white",
        shadow && "shadow-sm border border-gray-100",
        paddingClasses[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon,
  color = "green",
  className,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
  color?: "green" | "orange" | "red" | "blue";
  className?: string;
}) {
  const colorClasses = {
    green:  "bg-brand-50 border-brand-100",
    orange: "bg-accent-50 border-accent-100",
    red:    "bg-danger-50 border-danger-100",
    blue:   "bg-blue-50 border-blue-100",
  };

  const iconColors = {
    green:  "text-brand-600",
    orange: "text-accent-600",
    red:    "text-danger-600",
    blue:   "text-blue-600",
  };

  return (
    <div className={cn("rounded-2xl border p-4", colorClasses[color], className)}>
      {icon && <div className={cn("mb-2 text-2xl", iconColors[color])}>{icon}</div>}
      <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</p>
      <p className="mt-1 text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}
