"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/lib/language-context";
import { cn } from "@/lib/utils";
import { Home, TrendingUp, Users, Settings } from "lucide-react";

const navItems = [
  { href: "/",          icon: Home,       labelKey: "dashboard" as const },
  { href: "/income",    icon: TrendingUp, labelKey: "income" as const },
  { href: "/debtors",   icon: Users,      labelKey: "debtors" as const },
  { href: "/settings",  icon: Settings,   labelKey: "settings" as const },
];

export function BottomNav() {
  const pathname = usePathname();
  const { t } = useLanguage();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-gray-100 bg-white shadow-lg pb-safe">
      <div className="flex max-w-lg mx-auto">
        {navItems.map(({ href, icon: Icon, labelKey }) => {
          const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-1 flex-col items-center justify-center gap-1 py-3",
                "text-xs font-medium transition-colors min-h-[56px]",
                isActive
                  ? "text-brand-600"
                  : "text-gray-400 hover:text-gray-600"
              )}
            >
              <Icon
                className={cn("h-5 w-5 transition-transform", isActive && "scale-110")}
                strokeWidth={isActive ? 2.5 : 1.8}
              />
              <span>{t(labelKey)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
