import { Visitor, DeletionLog, VisitorStatusType } from '../domain/types';

export interface VisitorRepository {
  getAll(): Promise<Visitor[]>;
  getById(id: string): Promise<Visitor | null>;
  create(visitor: Omit<Visitor, 'id' | 'registeredAt' | 'updatedAt' | 'status'>): Promise<Visitor>;
  update(id: string, data: Partial<Pick<Visitor, 'fullName' | 'institution' | 'visitPurpose'>>): Promise<Visitor>;
  updateStatus(id: string, status: VisitorStatusType): Promise<Visitor>;
  delete(id: string, reason: string): Promise<DeletionLog>;
  getDeletionLogs(): Promise<DeletionLog[]>;
  getLastSeenDashboard(): string | null;
  setLastSeenDashboard(time: string): void;
  subscribeToChanges?(onChange: () => void): () => void;
}
