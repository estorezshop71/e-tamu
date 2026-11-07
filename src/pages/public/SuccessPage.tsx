import { FC } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/Badge';
import { Visitor } from '../../domain/types';
import { VISIT_PURPOSE_LABELS } from '../../domain/constants';
import { formatWIB } from '../../lib/datetime';
import {
  CheckCircle2,
  Building,
  User,
  Clock,
  Briefcase,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';

export const SuccessPage: FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Hanya tampilkan jika berasal dari pengiriman formulir pendaftaran langsung (proteksi privasi PII)
  const visitor: Visitor | null = (location.state as { visitor?: Visitor })?.visitor || null;

  if (!visitor) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4">
        <div className="w-14 h-14 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
          <ShieldAlert className="w-7 h-7 text-slate-400" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-brand-text">Tidak Ada Tiket Pendaftaran Aktif</h2>
          <p className="text-xs text-brand-text-muted">
            Halaman ini hanya dapat diakses sesaat setelah Anda berhasil mengisi dan mengirimkan formulir buku tamu.
          </p>
        </div>
        <Link to="/">
          <Button variant="primary" className="text-xs font-semibold">
            Isi Formulir Tamu
          </Button>
        </Link>
      </div>
    );
  }

  // Nomor referensi kunjungan turunan dari tanggal dan id (D-09)
  const refCode = `GT-${visitor.id.slice(0, 6).toUpperCase()}`;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      {/* Success Hero Header */}
      <div className="text-center space-y-3">
        <div className="w-16 h-16 bg-emerald-100 text-brand-accent-fg rounded-full flex items-center justify-center mx-auto shadow-sm ring-8 ring-emerald-50">
          <CheckCircle2 className="w-10 h-10 text-emerald-600" />
        </div>
        <div className="space-y-1">
          <span className="text-xs uppercase font-bold tracking-wider text-brand-accent-fg">
            Pendaftaran Berhasil
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-text font-heading">
            Terima Kasih atas Kunjungan Anda
          </h1>
          <p className="text-xs sm:text-sm text-brand-text-muted max-w-md mx-auto">
            Data kedatangan Anda telah tercatat secara digital di sistem resepsionis PT Greentech Indonesia.
          </p>
        </div>
      </div>

      {/* Visitor Pass / Ringkasan Tiket */}
      <Card className="overflow-hidden border-2 border-brand-border/80 shadow-md p-0">
        {/* Ticket Header */}
        <div className="bg-brand-primary text-white p-4 sm:p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-300 block">
              Nomor Referensi Kunjungan
            </span>
            <span className="font-mono font-bold text-lg text-white">{refCode}</span>
          </div>
          <StatusBadge status={visitor.status} className="bg-white/90 shadow-sm" />
        </div>

        {/* Ticket Body */}
        <div className="p-6 space-y-4 bg-white">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-brand-border/60">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-brand-primary flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] uppercase font-semibold text-brand-text-muted block">
                  Nama Pengunjung
                </span>
                <span className="text-sm font-bold text-brand-text">{visitor.fullName}</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-brand-primary flex items-center justify-center shrink-0">
                <Building className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] uppercase font-semibold text-brand-text-muted block">
                  Instansi / Perusahaan
                </span>
                <span className="text-sm font-bold text-brand-text">{visitor.institution}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-brand-primary flex items-center justify-center shrink-0">
                <Briefcase className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] uppercase font-semibold text-brand-text-muted block">
                  Tujuan Kunjungan
                </span>
                <span className="text-sm font-semibold text-brand-text">
                  {VISIT_PURPOSE_LABELS[visitor.visitPurpose] || visitor.visitPurpose}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-brand-primary flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] uppercase font-semibold text-brand-text-muted block">
                  Waktu Kedatangan (WIB)
                </span>
                <span className="text-sm font-semibold text-brand-text font-mono">
                  {formatWIB(visitor.registeredAt)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Step Instructions Banner */}
        <div className="bg-brand-surface-muted border-t border-brand-border/60 p-4 flex items-start gap-3 text-xs text-brand-text">
          <ShieldAlert className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
          <p>
            <strong>Langkah Selanjutnya:</strong> Silakan informasikan nama Anda atau tunjukkan kode referensi di atas kepada petugas resepsionis di front desk.
          </p>
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <Button
          variant="primary"
          onClick={() => navigate('/')}
          className="w-full sm:w-auto"
        >
          <span>Pendaftaran Tamu Baru</span>
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>

        <Link to="/" className="w-full sm:w-auto">
          <Button variant="outline" className="w-full">
            <span>Kembali ke Beranda</span>
          </Button>
        </Link>
      </div>
    </div>
  );
};
