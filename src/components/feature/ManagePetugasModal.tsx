import { FC, useState, useEffect, FormEvent } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { AdminUser } from '../../domain/types';
import { adminRepository } from '../../data/adminRepository';
import {
  Users,
  UserPlus,
  Lock,
  User,
  Shield,
  Trash2,
  Power,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Eye,
  EyeOff,
} from 'lucide-react';

export interface ManagePetugasModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ManagePetugasModal: FC<ManagePetugasModalProps> = ({ isOpen, onClose }) => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form tambah petugas
  const [showAddForm, setShowAddForm] = useState(false);
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('Petugas Front Desk');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadUsers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await adminRepository.getAll();
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar petugas.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadUsers();
      setShowAddForm(false);
      setSuccessMsg(null);
      setError(null);
    }
  }, [isOpen]);

  const handleCreatePetugas = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!fullName.trim() || !username.trim() || !password.trim()) {
      setError('Semua field wajib diisi.');
      return;
    }

    if (username.trim().length < 3) {
      setError('Username minimal 3 karakter.');
      return;
    }

    if (password.trim().length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }

    setIsSubmitting(true);
    try {
      await adminRepository.create({
        fullName: fullName.trim(),
        username: username.trim(),
        role: role.trim(),
        password: password.trim(),
      });

      setSuccessMsg(`Petugas "${fullName}" (@${username.toLowerCase()}) berhasil ditambahkan ke Supabase!`);
      setFullName('');
      setUsername('');
      setPassword('');
      setShowAddForm(false);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambahkan petugas.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (user: AdminUser) => {
    try {
      await adminRepository.toggleActive(user.id, user.isActive);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengubah status petugas.');
    }
  };

  const handleDeletePetugas = async (user: AdminUser) => {
    const confirm = window.confirm(
      `Apakah Anda yakin ingin menghapus akun petugas "${user.fullName}" (@${user.username})? Tindakan ini tidak dapat dibatalkan.`
    );
    if (!confirm) return;

    try {
      await adminRepository.delete(user.id);
      setSuccessMsg(`Akun petugas "${user.fullName}" berhasil dihapus.`);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus akun petugas.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Kelola Pengguna Petugas Front Desk"
      subtitle="Daftar akun admin yang tersimpan di database cloud Supabase"
      maxWidth="2xl"
    >
      <div className="space-y-5">
        {/* Alerts */}
        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Action Header */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-brand-border">
          <div className="flex items-center gap-2 text-xs font-semibold text-brand-text">
            <Users className="w-4 h-4 text-brand-primary" />
            <span>Daftar Petugas Aktif ({users.length})</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={loadUsers}
              isLoading={isLoading}
              className="text-xs"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1" />
              <span>Segarkan</span>
            </Button>

            <Button
              variant={showAddForm ? 'secondary' : 'primary'}
              size="sm"
              onClick={() => {
                setShowAddForm(!showAddForm);
                setError(null);
                setSuccessMsg(null);
              }}
              className="text-xs"
            >
              <UserPlus className="w-3.5 h-3.5 mr-1" />
              <span>{showAddForm ? 'Tutup Formulir' : 'Tambah Petugas'}</span>
            </Button>
          </div>
        </div>

        {/* Formulir Tambah Petugas Baru (Collapsible) */}
        {showAddForm && (
          <form
            onSubmit={handleCreatePetugas}
            className="p-4 sm:p-5 rounded-xl bg-emerald-50/50 border border-emerald-200 space-y-4 animate-fadeIn"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-950 pb-2 border-b border-emerald-200/60">
              <UserPlus className="w-4 h-4 text-emerald-700" />
              <span>Tambah Akun Petugas Baru</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Nama Lengkap */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Nama Lengkap <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <User className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Siti Nurhaliza"
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-brand-primary bg-white"
                  />
                </div>
              </div>

              {/* Username */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Username <span className="text-red-500">* (min. 3 karakter)</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 text-xs">
                    @
                  </span>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="sitinur"
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-brand-primary bg-white"
                  />
                </div>
              </div>

              {/* Peran / Jabatan */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Peran / Jabatan
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Shield className="w-3.5 h-3.5" />
                  </div>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-brand-primary bg-white"
                  >
                    <option value="Petugas Front Desk">Petugas Front Desk</option>
                    <option value="Resepsionis">Resepsionis</option>
                    <option value="Keamanan / Security">Keamanan / Security</option>
                    <option value="Administrator">Administrator</option>
                  </select>
                </div>
              </div>

              {/* Kata Sandi */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Kata Sandi <span className="text-red-500">* (min. 6 karakter)</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-8 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-brand-primary bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowAddForm(false)}
                className="text-xs"
              >
                Batal
              </Button>
              <Button
                type="submit"
                size="sm"
                isLoading={isSubmitting}
                className="text-xs font-bold"
              >
                Simpan Petugas ke Supabase
              </Button>
            </div>
          </form>
        )}

        {/* Tabel Pengguna Petugas */}
        <div className="overflow-x-auto border border-brand-border rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-brand-border font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-4 py-3">Nama Petugas</th>
                <th className="px-4 py-3">Username</th>
                <th className="px-4 py-3">Peran</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/60">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-brand-text-muted">
                    {isLoading ? 'Sedang memuat data petugas...' : 'Belum ada data petugas di Supabase.'}
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-semibold text-brand-text">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-[11px] shrink-0">
                          {u.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p>{u.fullName}</p>
                          <p className="text-[10px] text-slate-400">
                            {u.lastLoginAt ? `Login terakhir: ${new Date(u.lastLoginAt).toLocaleDateString('id-ID')}` : 'Belum pernah login'}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3 font-mono text-slate-600">
                      @{u.username}
                    </td>

                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                        {u.role}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                          u.isActive
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            u.isActive ? 'bg-emerald-500' : 'bg-slate-400'
                          }`}
                        />
                        {u.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(u)}
                          title={u.isActive ? 'Nonaktifkan akun' : 'Aktifkan akun'}
                          className={`p-1.5 rounded-lg border transition-colors ${
                            u.isActive
                              ? 'text-amber-600 border-amber-200 hover:bg-amber-50'
                              : 'text-emerald-600 border-emerald-200 hover:bg-emerald-50'
                          }`}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeletePetugas(u)}
                          title="Hapus akun petugas"
                          className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="text-[11px] text-brand-text-muted flex items-center gap-1.5 pt-1">
          <Shield className="w-3.5 h-3.5 text-slate-400" />
          <span>
            Kata sandi dienkripsi menggunakan standar keamanan algoritma bcrypt (pgcrypto) langsung di dalam PostgreSQL Supabase.
          </span>
        </div>
      </div>
    </Modal>
  );
};
