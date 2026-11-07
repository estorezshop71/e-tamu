import type { FC, HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'muted';
}

export const Card: FC<CardProps> = ({ children, className, variant = 'default', ...props }) => {
  return (
    <div
      className={twMerge(
        clsx(
          'rounded-xl border border-brand-border shadow-sm p-6',
          variant === 'default' ? 'bg-brand-surface' : 'bg-brand-surface-muted',
          className
        )
      )}
      {...props}
    >
      {children}
    </div>
  );
};
