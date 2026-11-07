import { Visitor, DeletionLog, VisitorStatusType, VisitPurposeType } from '../domain/types';
import { VisitorStatus, VisitPurpose, STORAGE_KEYS } from '../domain/constants';
import { VisitorRepository } from './VisitorRepository';

function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

const SAMPLE_VISITORS: Visitor[] = [
  {
    id: 'sample-001-hendro',
    fullName: 'Hendro Wijaya',
    institution: 'PT Sinar Abadi Energi',
    visitPurpose: VisitPurpose.MEETING,
    registeredAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    status: VisitorStatus.ACCEPTED,
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    isSample: true,
  },
  {
    id: 'sample-002-siti',
    fullName: 'Siti Nurhaliza',
    institution: 'Kementerian Lingkungan Hidup',
    visitPurpose: VisitPurpose.ADMINISTRATION,
    registeredAt: new Date(Date.now() - 3600000).toISOString(),
    status: VisitorStatus.WAITING,
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
    isSample: true,
  },
];

function isVisitorObject(obj: unknown): obj is Visitor {
  if (typeof obj !== 'object' || obj === null) return false;
  const v = obj as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    typeof v.fullName === 'string' &&
    typeof v.institution === 'string' &&
    typeof v.visitPurpose === 'string' &&
    typeof v.registeredAt === 'string' &&
    typeof v.status === 'string' &&
    typeof v.updatedAt === 'string'
  );
}

function isDeletionLogObject(obj: unknown): obj is DeletionLog {
  if (typeof obj !== 'object' || obj === null) return false;
  const d = obj as Record<string, unknown>;
  return (
    typeof d.id === 'string' &&
    typeof d.visitorId === 'string' &&
    typeof d.visitorName === 'string' &&
    typeof d.institution === 'string' &&
    typeof d.reason === 'string' &&
    typeof d.deletedAt === 'string'
  );
}

export class LocalStorageVisitorRepository implements VisitorRepository {
  private ensureInitialized(): void {
    if (typeof window === 'undefined') return;

    if (!localStorage.getItem(STORAGE_KEYS.SCHEMA_VERSION)) {
      localStorage.setItem(STORAGE_KEYS.SCHEMA_VERSION, '1');
    }

    if (localStorage.getItem(STORAGE_KEYS.VISITORS) === null) {
      try {
        localStorage.setItem(STORAGE_KEYS.VISITORS, JSON.stringify(SAMPLE_VISITORS));
      } catch (err) {
        console.error('Failed to initialize sample visitors in LocalStorage:', err);
      }
    }

    if (localStorage.getItem(STORAGE_KEYS.DELETION_LOGS) === null) {
      try {
        localStorage.setItem(STORAGE_KEYS.DELETION_LOGS, JSON.stringify([]));
      } catch (err) {
        console.error('Failed to initialize deletion logs in LocalStorage:', err);
      }
    }
  }

  private readVisitors(): Visitor[] {
    this.ensureInitialized();
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.VISITORS);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(isVisitorObject);
    } catch (err) {
      console.error('Error reading visitors from LocalStorage, data may be corrupt:', err);
      return [];
    }
  }

  private writeVisitors(visitors: Visitor[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.VISITORS, JSON.stringify(visitors));
    } catch (err) {
      if (err instanceof DOMException && (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
        throw new Error('Memori penyimpanan browser (LocalStorage) telah penuh. Silakan bersihkan data lama.');
      }
      throw err;
    }
  }

  private readDeletionLogs(): DeletionLog[] {
    this.ensureInitialized();
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.DELETION_LOGS);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(isDeletionLogObject);
    } catch (err) {
      console.error('Error reading deletion logs from LocalStorage:', err);
      return [];
    }
  }

  private writeDeletionLogs(logs: DeletionLog[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.DELETION_LOGS, JSON.stringify(logs));
    } catch (err) {
      console.error('Failed to save deletion logs:', err);
    }
  }

  async getAll(): Promise<Visitor[]> {
    return this.readVisitors();
  }

  async getById(id: string): Promise<Visitor | null> {
    const list = this.readVisitors();
    const found = list.find((v) => v.id === id);
    return found || null;
  }

  async create(
    data: Omit<Visitor, 'id' | 'registeredAt' | 'updatedAt' | 'status'>
  ): Promise<Visitor> {
    const now = new Date().toISOString();
    const newVisitor: Visitor = {
      id: generateUUID(),
      fullName: data.fullName.trim(),
      institution: data.institution.trim(),
      visitPurpose: data.visitPurpose as VisitPurposeType,
      registeredAt: now,
      status: VisitorStatus.WAITING,
      updatedAt: now,
      isSample: false,
    };

    const current = this.readVisitors();
    // Taruh data pendaftaran baru di paling awal
    const updated = [newVisitor, ...current];
    this.writeVisitors(updated);

    return newVisitor;
  }

  async update(
    id: string,
    data: Partial<Pick<Visitor, 'fullName' | 'institution' | 'visitPurpose'>>
  ): Promise<Visitor> {
    const current = this.readVisitors();
    const index = current.findIndex((v) => v.id === id);
    if (index === -1) {
      throw new Error(`Data tamu dengan ID ${id} tidak ditemukan.`);
    }

    const existing = current[index];
    const now = new Date().toISOString();

    const updatedVisitor: Visitor = {
      ...existing,
      ...(data.fullName !== undefined ? { fullName: data.fullName.trim() } : {}),
      ...(data.institution !== undefined ? { institution: data.institution.trim() } : {}),
      ...(data.visitPurpose !== undefined ? { visitPurpose: data.visitPurpose } : {}),
      registeredAt: existing.registeredAt, // Immutability guarantee
      updatedAt: now,
    };

    current[index] = updatedVisitor;
    this.writeVisitors(current);

    return updatedVisitor;
  }

  async updateStatus(id: string, status: VisitorStatusType): Promise<Visitor> {
    const current = this.readVisitors();
    const index = current.findIndex((v) => v.id === id);
    if (index === -1) {
      throw new Error(`Data tamu dengan ID ${id} tidak ditemukan.`);
    }

    const existing = current[index];
    const now = new Date().toISOString();

    const updatedVisitor: Visitor = {
      ...existing,
      status,
      registeredAt: existing.registeredAt, // Immutability guarantee
      updatedAt: now,
    };

    current[index] = updatedVisitor;
    this.writeVisitors(current);

    return updatedVisitor;
  }

  async delete(id: string, reason: string): Promise<DeletionLog> {
    const trimmedReason = reason ? reason.trim() : '';
    if (!trimmedReason) {
      throw new Error('Alasan penghapusan wajib diisi.');
    }

    const current = this.readVisitors();
    const target = current.find((v) => v.id === id);
    if (!target) {
      throw new Error(`Data tamu dengan ID ${id} tidak ditemukan.`);
    }

    // Filter out target
    const remaining = current.filter((v) => v.id !== id);
    this.writeVisitors(remaining);

    // Write deletion log
    const deletionLog: DeletionLog = {
      id: generateUUID(),
      visitorId: target.id,
      visitorName: target.fullName,
      institution: target.institution,
      reason: trimmedReason,
      deletedAt: new Date().toISOString(),
    };

    const currentLogs = this.readDeletionLogs();
    this.writeDeletionLogs([deletionLog, ...currentLogs]);

    return deletionLog;
  }

  async getDeletionLogs(): Promise<DeletionLog[]> {
    return this.readDeletionLogs();
  }

  getLastSeenDashboard(): string | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(STORAGE_KEYS.DASHBOARD_LAST_SEEN);
  }

  setLastSeenDashboard(time: string): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.DASHBOARD_LAST_SEEN, time);
  }

  subscribeToChanges(onChange: () => void): () => void {
    if (typeof window === 'undefined') return () => {};
    const listener = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.VISITORS) {
        onChange();
      }
    };
    window.addEventListener('storage', listener);
    return () => window.removeEventListener('storage', listener);
  }
}

// Singleton repository instance for the application
export const visitorRepository: VisitorRepository = new LocalStorageVisitorRepository();
