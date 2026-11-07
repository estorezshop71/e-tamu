import type { FC } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { VisitorStatus, VisitorStatusType, VISITOR_STATUS_LABELS } from '../../domain/constants';

interface BadgeProps {
  status?: VisitorStatusType;
  label?: string;
  className?: string;
}

export const StatusBadge: FC<BadgeProps> = ({ status = VisitorStatus.WAITING, label, className }) => {
  const displayLabel = label || VISITOR_STATUS_LABELS[status] || status;

  const statusConfig = {
    [VisitorStatus.WAITING]: {
      bg: 'bg-status-waiting-bg text-status-waiting-fg border-amber-200/60',
      dot: 'bg-status-waiting-dot',
    },
    [VisitorStatus.ACCEPTED]: {
      bg: 'bg-status-accepted-bg text-status-accepted-fg border-emerald-200/60',
      dot: 'bg-status-accepted-dot',
    },
    [VisitorStatus.COMPLETED]: {
      bg: 'bg-status-completed-bg text-status-completed-fg border-slate-200/80',
      dot: 'bg-status-completed-dot',
    },
    [VisitorStatus.REJECTED]: {
      bg: 'bg-status-rejected-bg text-status-rejected-fg border-red-200/60',
      dot: 'bg-status-rejected-dot',
    },
  };

  const config = statusConfig[status] || statusConfig[VisitorStatus.WAITING];

  return (
    <span
      className={twMerge(
        clsx(
          'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border',
          config.bg,
          className
        )
      )}
    >
      <span className={clsx('w-2 h-2 rounded-full shrink-0', config.dot)} aria-hidden="true" />
      <span>{displayLabel}</span>
    </span>
  );
};
