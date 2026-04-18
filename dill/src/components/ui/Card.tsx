import { type ReactNode } from 'react';
import { cx } from '@/lib/utils';

interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  onClick?: () => void;
  pressable?: boolean;
}

const paddingStyles = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

export function Card({ children, className, padding = 'md', onClick, pressable }: CardProps) {
  const isClickable = !!onClick || pressable;
  return (
    <div
      onClick={onClick}
      className={cx(
        'bg-white rounded-3xl shadow-sm border border-gray-100',
        paddingStyles[padding],
        isClickable && 'cursor-pointer active:scale-[0.98] transition-transform touch-manipulation',
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('mb-3', className)}>{children}</div>;
}

export function CardTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h3 className={cx('text-base font-semibold text-gray-800', className)}>{children}</h3>;
}

export function CardSubtitle({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cx('text-sm text-gray-500 mt-0.5', className)}>{children}</p>;
}
