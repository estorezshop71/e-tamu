import { FC, useEffect, useState, useCallback, useMemo } from 'react';
import { visitorRepository, isUsingSupabase } from '../../data';
import { Visitor, VisitorStats } from '../../domain/types';
import { calculateTodayStats } from '../../domain/stats';
import { StatsCards } from '../../components/feature/StatsCards';
import { VisitorTable } from '../../components/feature/VisitorTable';
import { NewVisitorNotification } from '../../components/feature/NewVisitorNotification';
import { VisitorDetailModal } from '../../components/feature/VisitorDetailModal';
import { ChangeStatusModal } from '../../components/feature/ChangeStatusModal';
import { EditVisitorModal } from '../../components/feature/EditVisitorModal';
import { DeleteVisitorModal } from '../../components/feature/DeleteVisitorModal';
import { DeletionLogsModal } from '../../components/feature/DeletionLogsModal';
import { Button } from '../../components/ui/Button';
import { exportVisitorsToPDF } from '../../lib/pdf';
import {
  RotateCw,
  FileSpreadsheet,
  Search,
  X,
  History,
  ShieldCheck,
} from 'lucide-react';

export const DashboardPage: FC = () => {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [stats, setStats] = useState<VisitorStats>({
    todayTotal: 0,
    todayWaiting: 0,
    todayAccepted: 0,
    todayCompleted: 0,
    todayRejected: 0,
  });
  const [loading, setLoading] = useState(true);
  const [newCount, setNewCount] = useState(0);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('ALL');
  const [isExporting, setIsExporting] = useState(false);

  // Modal State
  const [detailVisitor, setDetailVisitor] = useState<Visitor | null>(null);
  const [statusVisitor, setStatusVisitor] = useState<Visitor | null>(null);
  const [editVisitor, setEditVisitor] = useState<Visitor | null>(null);
  const [deleteVisitor, setDeleteVisitor] = useState<Visitor | null>(null);
  const [showDeletionLogs, setShowDeletionLogs] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const allVisitors = await visitorRepository.getAll();
      setVisitors(allVisitors);
      setStats(calculateTodayStats(allVisitors));

      // Hitung pendaftaran baru sejak dashboard_last_seen via repository
      const lastSeenRaw = visitorRepository.getLastSeenDashboard();
      if (lastSeenRaw) {
        const lastSeenTime = new Date(lastSeenRaw).getTime();
        const fresh = allVisitors.filter(
          (v) => !v.isSample && new Date(v.registeredAt).getTime() > lastSeenTime
        );
        setNewCount(fresh.length);
      } else {
        visitorRepository.setLastSeenDashboard(new Date().toISOString());
      }
    } catch (err) {
      console.error('Failed to load visitors in Dashboard:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();

    // Berlangganan perubahan Realtime / Multi-tab Storage
    if (visitorRepository.subscribeToChanges) {
      const unsubscribe = visitorRepository.subscribeToChanges(() => {
        loadData();
      });
      return () => unsubscribe();
    }
  }, [loadData]);

  const handleDismissNewNotification = () => {
    visitorRepository.setLastSeenDashboard(new Date().toISOString());
    setNewCount(0);
  };

  const handleExportPDF = () => {
    setIsExporting(true);
    try {
      exportVisitorsToPDF(filteredVisitors.length > 0 ? filteredVisitors : visitors);
    } catch (err) {
      console.error('Gagal mengekspor PDF:', err);
    } finally {
      setIsExporting(false);
    }
  };

  // Filter gabungan: Pencarian nama/instansi + Filter status kartu statistik
  const filteredVisitors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return visitors.filter((v) => {
      // 1. Status Filter
      if (selectedFilter !== 'ALL') {
        if (selectedFilter === 'COMPLETED_OR_REJECTED') {
          if (v.status !== 'COMPLETED' && v.status !== 'REJECTED') return false;
        } else if (v.status !== selectedFilter) {
          return false;
        }
      }

      // 2. Search Query (Nama Lengkap ATAU Instansi)
      if (q) {
        const matchName = v.fullName.toLowerCase().includes(q);
        const matchInstitution = v.institution.toLowerCase().includes(q);
        if (!matchName && !matchInstitution) return false;
      }

      return true;
    });
  }, [visitors, selectedFilter, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Top Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-brand-border/60">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-text font-heading">
              Dashboard Tamu
            </h1>
            {isUsingSupabase ? (
              <span className="text-[11px] font-semibold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full border border-emerald-300 flex items-center gap-1 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                Cloud Realtime (Supabase)
              </span>
            ) : (
              <span className="text-[11px] font-semibold bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full border border-slate-200">
                Mode Lokal (LocalStorage)
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-brand-text-muted mt-0.5">
            Pantau dan kelola kehadiran pengunjung di kantor PT Greentech Indonesia secara real-time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowDeletionLogs(true)}
            className="text-xs flex items-center gap-1.5 bg-white text-slate-700"
          >
            <History className="w-3.5 h-3.5 text-slate-500" />
            <span>Riwayat Hapus</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={loadData}
            isLoading={loading}
            className="text-xs flex items-center gap-1.5 bg-white"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Segarkan</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportPDF}
            isLoading={isExporting}
            className="text-xs flex items-center gap-1.5 bg-white text-emerald-800 border-emerald-300 hover:bg-emerald-50"
            title="Unduh rekapitulasi data pengunjung dalam format PDF"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
            <span>Ekspor PDF</span>
          </Button>
        </div>
      </div>

      {/* Indikator Pendaftaran Baru */}
      <NewVisitorNotification
        newCount={newCount}
        onDismiss={handleDismissNewNotification}
      />

      {/* 4 Kartu Statistik Kunjungan Hari Ini (WIB) */}
      <StatsCards
        stats={stats}
        selectedFilter={selectedFilter}
        onSelectFilter={setSelectedFilter}
      />

      {/* Section Filter & Pencarian */}
      <div className="bg-white rounded-xl border border-brand-border p-4 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search Input Bar */}
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama pengunjung atau nama instansi..."
            className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-brand-border text-xs sm:text-sm text-brand-text bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-100 focus:border-brand-primary transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
              aria-label="Bersihkan pencarian"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Counter Info */}
        <div className="flex items-center justify-between md:justify-end gap-3 text-xs text-brand-text-muted">
          <span>
            Menampilkan <strong>{filteredVisitors.length}</strong> dari <strong>{visitors.length}</strong> tamu
          </span>

          {(selectedFilter !== 'ALL' || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedFilter('ALL');
                setSearchQuery('');
              }}
              className="text-xs text-brand-primary font-bold hover:underline ml-2"
            >
              Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* Tabel Pengunjung */}
      <VisitorTable
        visitors={filteredVisitors}
        onSelectVisitor={(v) => setDetailVisitor(v)}
        onStatusChange={(v) => setStatusVisitor(v)}
        onEditVisitor={(v) => setEditVisitor(v)}
        onDeleteVisitor={(v) => setDeleteVisitor(v)}
      />

      {/* Security Note Footer */}
      <div className="p-3.5 rounded-xl bg-slate-50 border border-brand-border/60 text-xs text-brand-text-muted flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
        <p>
          {import.meta.env.VITE_STORAGE_PROVIDER === 'supabase'
            ? 'Data tersinkronisasi aman ke Cloud Database Supabase secara Realtime. Seluruh perubahan status, edit, dan penghapusan tercatat langsung di database cloud.'
            : 'Data tersimpan di penyimpanan lokal browser resepsionis (LocalStorage). Seluruh perubahan status, edit, dan penghapusan tercatat langsung di perangkat ini.'}
        </p>
      </div>

      {/* Modals */}
      <VisitorDetailModal
        visitor={detailVisitor}
        isOpen={!!detailVisitor}
        onClose={() => setDetailVisitor(null)}
        onOpenStatusModal={(v) => setStatusVisitor(v)}
        onOpenEditModal={(v) => setEditVisitor(v)}
        onOpenDeleteModal={(v) => setDeleteVisitor(v)}
      />

      <ChangeStatusModal
        visitor={statusVisitor}
        isOpen={!!statusVisitor}
        onClose={() => setStatusVisitor(null)}
        onSuccess={loadData}
      />

      <EditVisitorModal
        visitor={editVisitor}
        isOpen={!!editVisitor}
        onClose={() => setEditVisitor(null)}
        onSuccess={loadData}
      />

      <DeleteVisitorModal
        visitor={deleteVisitor}
        isOpen={!!deleteVisitor}
        onClose={() => setDeleteVisitor(null)}
        onSuccess={loadData}
      />

      <DeletionLogsModal
        isOpen={showDeletionLogs}
        onClose={() => setShowDeletionLogs(false)}
      />
    </div>
  );
};
