'use client';

import { type ReactNode } from 'react';
import Link from 'next/link';
import { cx } from '@/lib/utils';

interface HeaderProps {
  title?: string;
  back?: boolean;
  backHref?: string;
  right?: ReactNode;
  className?: string;
  transparent?: boolean;
}

export function Header({ title, back, backHref = '/', right, className, transparent }: HeaderProps) {
  return (
    <header
      className={cx(
        'sticky top-0 z-30 flex items-center justify-between px-4 h-14',
        transparent ? 'bg-transparent' : 'bg-white border-b border-gray-100',
        className
      )}
    >
      <div className="flex items-center gap-2 min-w-0">
        {back && (
          <Link
            href={backHref}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 flex-shrink-0 touch-manipulation"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </Link>
        )}
        {title && (
          <h1 className="text-lg font-bold text-gray-900 truncate">{title}</h1>
        )}
      </div>
      {right && <div className="flex items-center gap-2 flex-shrink-0">{right}</div>}
    </header>
  );
}

export function AppLogo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'text-xl', md: 'text-2xl', lg: 'text-4xl' };
  return (
    <span className={cx('font-black tracking-tight text-brand-600', sizes[size])}>
      DILL
    </span>
  );
}
