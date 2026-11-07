import type { FC } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Building2, ShieldCheck } from 'lucide-react';

export const PublicLayout: FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-brand-text">
      {/* Top Header */}
      <header className="bg-brand-surface border-b border-brand-border sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-lg bg-brand-primary flex items-center justify-center text-white font-bold shadow-sm">
              <Building2 className="w-5 h-5 text-brand-accent" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider font-semibold text-brand-accent-fg">
                Buku Tamu Digital
              </div>
              <div className="font-heading font-bold text-base text-brand-text leading-tight group-hover:text-brand-primary transition-colors">
                PT Greentech Indonesia
              </div>
            </div>
          </Link>

          <Link
            to="/admin/login"
            className="text-xs font-medium text-brand-text-muted hover:text-brand-primary transition-colors flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-brand-border hover:border-brand-primary bg-white"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-brand-primary" />
            <span>Portal Petugas</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 md:py-10">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-brand-border/60 bg-white py-6 text-center text-xs text-brand-text-muted">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© {new Date().getFullYear()} PT Greentech Indonesia. Hak Cipta Dilindungi.</p>
          <p className="text-[11px] text-slate-400">
            Versi Demo MVP (Penyimpanan Lokal Browser)
          </p>
        </div>
      </footer>
    </div>
  );
};
