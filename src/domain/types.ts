import { VisitorStatusType, VisitPurposeType } from './constants';

export type { VisitorStatusType, VisitPurposeType };

export interface Visitor {
  id: string;
  fullName: string;
  institution: string;
  visitPurpose: VisitPurposeType;
  registeredAt: string; // ISO 8601 UTC string (immutable)
  status: VisitorStatusType;
  updatedAt: string; // ISO 8601 UTC string
  isSample?: boolean;
}

export interface DeletionLog {
  id: string;
  visitorId: string;
  visitorName: string;
  institution: string;
  reason: string;
  deletedAt: string; // ISO 8601 UTC string
}

export interface AdminSession {
  username: string;
  fullName?: string;
  role?: string;
  loggedInAt: string; // ISO 8601 UTC string
  expiresAt: string; // ISO 8601 UTC string
}

export interface AdminUser {
  id: string;
  username: string;
  fullName: string;
  role: string;
  isActive: boolean;
  createdAt: string; // ISO 8601 UTC string
  lastLoginAt?: string | null;
}

export interface VisitorStats {
  todayTotal: number;
  todayWaiting: number;
  todayAccepted: number;
  todayCompleted: number;
  todayRejected: number;
}
