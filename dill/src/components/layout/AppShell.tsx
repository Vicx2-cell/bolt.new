'use client';

import { type ReactNode } from 'react';
import { BottomNav } from './BottomNav';
import { useOffline } from '@/hooks/useOffline';
import { useI18n } from '@/hooks/useI18n';
import { cx } from '@/lib/utils';

interface AppShellProps {
  children: ReactNode;
  hideNav?: boolean;
}

export function AppShell({ children, hideNav }: AppShellProps) {
  const { offline, syncing } = useOffline();
  const { t } = useI18n();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col max-w-lg mx-auto relative">
      {/* Offline / sync banner */}
      {(offline || syncing) && (
        <div
          className={cx(
            'fixed top-0 left-0 right-0 z-50 flex items-center justify-center gap-2 py-2 text-sm font-medium text-white',
            offline ? 'bg-gray-700' : 'bg-brand-600'
          )}
        >
          {offline ? (
            <>
              <span>📵</span>
              <span>{t('common.offline')}</span>
            </>
          ) : (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span>{t('common.syncing')}</span>
            </>
          )}
        </div>
      )}

      <main className={cx('flex-1', !hideNav && 'pb-20', (offline || syncing) && 'pt-9')}>
        {children}
      </main>

      {!hideNav && <BottomNav />}
    </div>
  );
}
