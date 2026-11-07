export const VisitorStatus = {
  WAITING: 'WAITING',
  ACCEPTED: 'ACCEPTED',
  COMPLETED: 'COMPLETED',
  REJECTED: 'REJECTED',
} as const;

export type VisitorStatusType = (typeof VisitorStatus)[keyof typeof VisitorStatus];

export const VISITOR_STATUS_LABELS: Record<VisitorStatusType, string> = {
  [VisitorStatus.WAITING]: 'Menunggu',
  [VisitorStatus.ACCEPTED]: 'Diterima',
  [VisitorStatus.COMPLETED]: 'Selesai',
  [VisitorStatus.REJECTED]: 'Ditolak',
};

export const VisitPurpose = {
  MEETING: 'MEETING',
  BUSINESS_VISIT: 'BUSINESS_VISIT',
  DELIVERY: 'DELIVERY',
  ADMINISTRATION: 'ADMINISTRATION',
  INTERVIEW: 'INTERVIEW',
} as const;

export type VisitPurposeType = (typeof VisitPurpose)[keyof typeof VisitPurpose];

export const VISIT_PURPOSE_LABELS: Record<VisitPurposeType, string> = {
  [VisitPurpose.MEETING]: 'Meeting / Rapat',
  [VisitPurpose.BUSINESS_VISIT]: 'Kunjungan Bisnis',
  [VisitPurpose.DELIVERY]: 'Pengiriman Barang',
  [VisitPurpose.ADMINISTRATION]: 'Keperluan Administrasi',
  [VisitPurpose.INTERVIEW]: 'Wawancara / Rekrutmen',
};

export const STORAGE_KEYS = {
  VISITORS: 'etamu_visitors_v1',
  DELETION_LOGS: 'etamu_deletion_logs_v1',
  ADMIN_SESSION: 'etamu_admin_session_v1',
  SCHEMA_VERSION: 'etamu_schema_version',
  DASHBOARD_LAST_SEEN: 'etamu_dashboard_last_seen',
} as const;
