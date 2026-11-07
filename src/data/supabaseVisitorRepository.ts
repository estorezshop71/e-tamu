import { getSupabaseClient } from '../lib/supabase';
import { Visitor, DeletionLog, VisitorStatusType, VisitPurposeType } from '../domain/types';
import { STORAGE_KEYS } from '../domain/constants';
import { VisitorRepository } from './VisitorRepository';

interface VisitorRow {
  id: string;
  full_name: string;
  institution: string;
  visit_purpose: string;
  status: string;
  registered_at: string;
  updated_at: string;
  is_sample: boolean;
}

interface DeletionLogRow {
  id: string;
  visitor_id: string;
  visitor_name: string;
  institution: string;
  reason: string;
  deleted_at: string;
}

function mapRowToVisitor(row: VisitorRow): Visitor {
  return {
    id: row.id,
    fullName: row.full_name,
    institution: row.institution,
    visitPurpose: row.visit_purpose as VisitPurposeType,
    status: row.status as VisitorStatusType,
    registeredAt: row.registered_at,
    updatedAt: row.updated_at,
    isSample: row.is_sample,
  };
}

function mapRowToDeletionLog(row: DeletionLogRow): DeletionLog {
  return {
    id: row.id,
    visitorId: row.visitor_id,
    visitorName: row.visitor_name,
    institution: row.institution,
    reason: row.reason,
    deletedAt: row.deleted_at,
  };
}

export class SupabaseVisitorRepository implements VisitorRepository {
  private getClient() {
    const client = getSupabaseClient();
    if (!client) {
      throw new Error(
        'Supabase belum dikonfigurasi. Pastikan VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY terisi di .env.'
      );
    }
    return client;
  }

  async getAll(): Promise<Visitor[]> {
    const supabase = this.getClient();
    const { data, error } = await supabase
      .from('visitors')
      .select('*')
      .order('registered_at', { ascending: false });

    if (error) {
      console.error('Error fetching visitors from Supabase:', error);
      throw new Error(`Gagal mengambil data tamu dari Supabase: ${error.message}`);
    }

    return (data as VisitorRow[]).map(mapRowToVisitor);
  }

  async getById(id: string): Promise<Visitor | null> {
    const supabase = this.getClient();
    const { data, error } = await supabase
      .from('visitors')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error('Error fetching visitor by id from Supabase:', error);
      throw new Error(`Gagal mengambil rincian tamu: ${error.message}`);
    }

    if (!data) return null;
    return mapRowToVisitor(data as VisitorRow);
  }

  async create(
    data: Omit<Visitor, 'id' | 'registeredAt' | 'updatedAt' | 'status'>
  ): Promise<Visitor> {
    const supabase = this.getClient();

    const payload = {
      full_name: data.fullName.trim(),
      institution: data.institution.trim(),
      visit_purpose: data.visitPurpose,
      status: 'WAITING',
      is_sample: false,
    };

    const { data: inserted, error } = await supabase
      .from('visitors')
      .insert(payload)
      .select()
      .single();

    if (error) {
      console.error('Error creating visitor in Supabase:', error);
      throw new Error(`Gagal menyimpan pendaftaran tamu ke Supabase: ${error.message}`);
    }

    return mapRowToVisitor(inserted as VisitorRow);
  }

  async update(
    id: string,
    data: Partial<Pick<Visitor, 'fullName' | 'institution' | 'visitPurpose'>>
  ): Promise<Visitor> {
    const supabase = this.getClient();

    const payload: Record<string, unknown> = {};
    if (data.fullName !== undefined) payload.full_name = data.fullName.trim();
    if (data.institution !== undefined) payload.institution = data.institution.trim();
    if (data.visitPurpose !== undefined) payload.visit_purpose = data.visitPurpose;

    const { data: updated, error } = await supabase
      .from('visitors')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating visitor in Supabase:', error);
      throw new Error(`Gagal memperbarui data tamu di Supabase: ${error.message}`);
    }

    return mapRowToVisitor(updated as VisitorRow);
  }

  async updateStatus(id: string, status: VisitorStatusType): Promise<Visitor> {
    const supabase = this.getClient();

    const { data: updated, error } = await supabase
      .from('visitors')
      .update({ status })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating visitor status in Supabase:', error);
      throw new Error(`Gagal memperbarui status di Supabase: ${error.message}`);
    }

    return mapRowToVisitor(updated as VisitorRow);
  }

  async delete(id: string, reason: string): Promise<DeletionLog> {
    const trimmedReason = reason ? reason.trim() : '';
    if (!trimmedReason) {
      throw new Error('Alasan penghapusan wajib diisi.');
    }

    const supabase = this.getClient();

    // 1. Coba panggil fungsi RPC resmi delete_visitor jika tersedia
    try {
      const { error: rpcError } = await supabase.rpc('delete_visitor', {
        p_id: id,
        p_reason: trimmedReason,
      });

      if (!rpcError) {
        // Ambil log yang baru dicatat
        const { data: logData } = await supabase
          .from('deletion_logs')
          .select('*')
          .eq('visitor_id', id)
          .order('deleted_at', { ascending: false })
          .limit(1)
          .single();

        if (logData) {
          return mapRowToDeletionLog(logData as DeletionLogRow);
        }
      }
    } catch {
      // Abaikan jika RPC belum di-create, gunakan alur direct fallback di bawah
    }

    // 2. Alur Fallback: Ambil target, simpan ke deletion_logs, lalu delete
    const target = await this.getById(id);
    if (!target) {
      throw new Error(`Data tamu dengan ID ${id} tidak ditemukan.`);
    }

    const logPayload = {
      visitor_id: target.id,
      visitor_name: target.fullName,
      institution: target.institution,
      reason: trimmedReason,
    };

    const { data: insertedLog, error: logError } = await supabase
      .from('deletion_logs')
      .insert(logPayload)
      .select()
      .single();

    if (logError) {
      console.error('Error creating deletion log in Supabase:', logError);
      throw new Error(`Gagal mencatat log penghapusan: ${logError.message}`);
    }

    const { error: deleteError } = await supabase
      .from('visitors')
      .delete()
      .eq('id', id);

    if (deleteError) {
      console.error('Error deleting visitor from Supabase:', deleteError);
      throw new Error(`Gagal menghapus data tamu: ${deleteError.message}`);
    }

    return mapRowToDeletionLog(insertedLog as DeletionLogRow);
  }

  async getDeletionLogs(): Promise<DeletionLog[]> {
    const supabase = this.getClient();
    const { data, error } = await supabase
      .from('deletion_logs')
      .select('*')
      .order('deleted_at', { ascending: false });

    if (error) {
      console.error('Error fetching deletion logs from Supabase:', error);
      throw new Error(`Gagal mengambil log penghapusan: ${error.message}`);
    }

    return (data as DeletionLogRow[]).map(mapRowToDeletionLog);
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
    const supabase = this.getClient();

    const channel = supabase
      .channel('public:visitors_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'visitors' },
        () => {
          onChange();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }
}

export const supabaseVisitorRepository = new SupabaseVisitorRepository();
