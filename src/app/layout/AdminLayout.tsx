import { FC, useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Building2, LogOut, ExternalLink, ShieldCheck, Users } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { logoutAdmin, getAdminSession } from '../../lib/auth';
import { ManagePetugasModal } from '../../components/feature/ManagePetugasModal';

export const AdminLayout: FC = () => {
  const navigate = useNavigate();
  const session = getAdminSession();
  const [isManagePetugasOpen, setIsManagePetugasOpen] = useState(false);

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-brand-text">
      {/* Top Admin Navigation */}
      <header className="bg-brand-surface border-b border-brand-border sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/admin" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-brand-primary flex items-center justify-center text-white font-bold shadow-sm">
                <Building2 className="w-5 h-5 text-brand-accent" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-heading font-bold text-base text-brand-text">
                    PT Greentech Indonesia
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200">
                    <ShieldCheck className="w-3 h-3" />
                    Front Desk
                  </span>
                </div>
                <div className="text-xs text-brand-text-muted">
                  Dashboard Manajemen Kunjungan Tamu
                </div>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex items-center gap-1.5 text-xs text-brand-text-muted hover:text-brand-primary px-3 py-2 rounded-lg border border-brand-border bg-white transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Buka Formulir</span>
            </Link>

            {/* Tombol Kelola Petugas (Supabase Users) */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsManagePetugasOpen(true)}
              className="text-xs text-brand-primary border-brand-primary/30 hover:bg-emerald-50"
            >
              <Users className="w-3.5 h-3.5 mr-1.5" />
              <span>Kelola Petugas</span>
            </Button>

            {session && (
              <div className="hidden md:flex items-center gap-2 text-xs text-brand-text-muted px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
                <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-[10px]">
                  {(session.fullName || session.username).charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="font-semibold text-brand-text leading-tight">
                    {session.fullName || session.username}
                  </div>
                  {session.role && (
                    <div className="text-[10px] text-slate-400 leading-tight">
                      {session.role}
                    </div>
                  )}
                </div>
              </div>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="text-xs text-brand-danger hover:bg-red-50 hover:border-red-200"
            >
              <LogOut className="w-3.5 h-3.5 mr-1" />
              <span>Keluar</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Admin Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <Outlet />
      </main>

      {/* Admin Footer */}
      <footer className="border-t border-brand-border/60 bg-white py-4 text-xs text-brand-text-muted">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>PT Greentech Indonesia — Front Desk Management</span>
          <span className="text-[11px] text-slate-400">
            Mode Penyimpanan:{' '}
            {import.meta.env.VITE_STORAGE_PROVIDER === 'supabase'
              ? 'Cloud Database Supabase (Realtime Synchronized)'
              : 'Browser LocalStorage (MVP Demo)'}
          </span>
        </div>
      </footer>

      {/* Modal Kelola Petugas (Supabase Authentication Users) */}
      <ManagePetugasModal
        isOpen={isManagePetugasOpen}
        onClose={() => setIsManagePetugasOpen(false)}
      />
    </div>
  );
};
