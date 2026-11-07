import { AdminUser } from '../domain/types';
import { getSupabaseClient } from '../lib/supabase';

interface AdminUserRow {
  id: string;
  username: string;
  full_name: string;
  role: string;
  is_active: boolean;
  created_at: string;
  last_login_at?: string | null;
}

function mapRowToAdminUser(row: AdminUserRow): AdminUser {
  return {
    id: row.id,
    username: row.username,
    fullName: row.full_name,
    role: row.role,
    isActive: row.is_active,
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at,
  };
}

export class SupabaseAdminRepository {
  private getClient() {
    const client = getSupabaseClient();
    if (!client) {
      throw new Error(
        'Supabase client belum dikonfigurasi. Pastikan VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY aktif.'
      );
    }
    return client;
  }

  async getAll(): Promise<AdminUser[]> {
    const supabase = this.getClient();

    const { data, error } = await supabase
      .from('admin_users')
      .select('id, username, full_name, role, is_active, created_at, last_login_at')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching admin users from Supabase:', error);
      throw new Error(`Gagal mengambil data petugas: ${error.message}`);
    }

    return (data as AdminUserRow[]).map(mapRowToAdminUser);
  }

  async create(payload: {
    username: string;
    fullName: string;
    role: string;
    password: string;
  }): Promise<string> {
    const supabase = this.getClient();

    const cleanUsername = payload.username.trim().toLowerCase();
    const cleanFullName = payload.fullName.trim();
    const cleanPassword = payload.password.trim();
    const cleanRole = payload.role.trim() || 'Petugas Front Desk';

    if (cleanUsername.length < 3) {
      throw new Error('Username minimal 3 karakter.');
    }
    if (cleanPassword.length < 6) {
      throw new Error('Kata sandi minimal 6 karakter.');
    }
    if (!cleanFullName) {
      throw new Error('Nama lengkap petugas wajib diisi.');
    }

    const { data, error } = await supabase.rpc('create_admin_user', {
      p_username: cleanUsername,
      p_full_name: cleanFullName,
      p_password: cleanPassword,
      p_role: cleanRole,
    });

    if (error) {
      console.error('Error creating admin user:', error);
      if (error.message.includes('unique') || error.message.includes('duplicate')) {
        throw new Error(`Username "${cleanUsername}" sudah digunakan oleh petugas lain.`);
      }
      throw new Error(`Gagal menambahkan petugas: ${error.message}`);
    }

    return data as string;
  }

  async toggleActive(id: string, currentStatus: boolean): Promise<boolean> {
    const supabase = this.getClient();
    const newStatus = !currentStatus;

    const { error } = await supabase
      .from('admin_users')
      .update({ is_active: newStatus })
      .eq('id', id);

    if (error) {
      console.error('Error toggling admin user status:', error);
      throw new Error(`Gagal mengubah status aktif petugas: ${error.message}`);
    }

    return newStatus;
  }

  async delete(id: string): Promise<void> {
    const supabase = this.getClient();

    const { error } = await supabase
      .from('admin_users')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting admin user:', error);
      throw new Error(`Gagal menghapus akun petugas: ${error.message}`);
    }
  }
}

export const adminRepository = new SupabaseAdminRepository();
