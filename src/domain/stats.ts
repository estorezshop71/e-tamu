import { Visitor, VisitorStats } from './types';
import { VisitorStatus } from './constants';
import { isTodayWIB } from '../lib/datetime';

export function calculateTodayStats(visitors: Visitor[]): VisitorStats {
  const stats: VisitorStats = {
    todayTotal: 0,
    todayWaiting: 0,
    todayAccepted: 0,
    todayCompleted: 0,
    todayRejected: 0,
  };

  for (const visitor of visitors) {
    if (isTodayWIB(visitor.registeredAt)) {
      stats.todayTotal++;

      switch (visitor.status) {
        case VisitorStatus.WAITING:
          stats.todayWaiting++;
          break;
        case VisitorStatus.ACCEPTED:
          stats.todayAccepted++;
          break;
        case VisitorStatus.COMPLETED:
          stats.todayCompleted++;
          break;
        case VisitorStatus.REJECTED:
          stats.todayRejected++;
          break;
      }
    }
  }

  return stats;
}
