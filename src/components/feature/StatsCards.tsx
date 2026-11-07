import type { FC } from 'react';
import { VisitorStats } from '../../domain/types';
import { Card } from '../ui/Card';
import { Users, Clock, CheckCircle2, CheckCheck } from 'lucide-react';

interface StatsCardsProps {
  stats: VisitorStats;
  selectedFilter?: string;
  onSelectFilter?: (filter: string) => void;
}

export const StatsCards: FC<StatsCardsProps> = ({ stats, selectedFilter = 'ALL', onSelectFilter }) => {
  const cards = [
    {
      id: 'ALL',
      title: 'Total Kunjungan',
      value: stats.todayTotal,
      subtitle: 'Hari ini (WIB)',
      icon: Users,
      color: 'text-brand-primary',
      bgIcon: 'bg-emerald-50 text-brand-primary',
      activeRing: 'ring-2 ring-brand-primary',
    },
    {
      id: 'WAITING',
      title: 'Menunggu',
      value: stats.todayWaiting,
      subtitle: 'Perlu konfirmasi',
      icon: Clock,
      color: 'text-amber-700',
      bgIcon: 'bg-amber-50 text-amber-700',
      activeRing: 'ring-2 ring-amber-500',
    },
    {
      id: 'ACCEPTED',
      title: 'Diterima',
      value: stats.todayAccepted,
      subtitle: 'Sedang berkunjung',
      icon: CheckCircle2,
      color: 'text-emerald-700',
      bgIcon: 'bg-emerald-50 text-emerald-700',
      activeRing: 'ring-2 ring-emerald-600',
    },
    {
      id: 'COMPLETED_OR_REJECTED',
      title: 'Selesai / Ditolak',
      value: stats.todayCompleted + stats.todayRejected,
      subtitle: `${stats.todayCompleted} selesai, ${stats.todayRejected} ditolak`,
      icon: CheckCheck,
      color: 'text-slate-700',
      bgIcon: 'bg-slate-100 text-slate-600',
      activeRing: 'ring-2 ring-slate-500',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => {
        const IconComponent = card.icon;
        const isSelected = selectedFilter === card.id;

        return (
          <Card
            key={card.id}
            onClick={() => onSelectFilter?.(card.id)}
            className={`p-5 transition-all cursor-pointer hover:shadow-md ${
              isSelected ? `${card.activeRing} bg-white shadow-sm` : 'bg-white hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-text-muted">
                {card.title}
              </span>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${card.bgIcon}`}>
                <IconComponent className="w-4 h-4" />
              </div>
            </div>

            <div className="mt-2">
              <div className={`text-2xl sm:text-3xl font-extrabold font-heading ${card.color}`}>
                {card.value}
              </div>
              <div className="text-[11px] text-brand-text-muted mt-1 truncate">
                {card.subtitle}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
};
