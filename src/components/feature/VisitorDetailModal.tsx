import type { FC } from 'react';
import { Visitor } from '../../domain/types';
import { VISIT_PURPOSE_LABELS } from '../../domain/constants';
import { StatusBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { formatWIB } from '../../lib/datetime';
import {
  User,
  Building,
  Briefcase,
  Clock,
  RotateCw,
  Hash,
  Edit2,
  Trash2,
  ArrowRightLeft,
} from 'lucide-react';

interface VisitorDetailModalProps {
  visitor: Visitor | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenStatusModal: (visitor: Visitor) => void;
  onOpenEditModal: (visitor: Visitor) => void;
  onOpenDeleteModal: (visitor: Visitor) => void;
}

export const VisitorDetailModal: FC<VisitorDetailModalProps> = ({
  visitor,
  isOpen,
  onClose,
  onOpenStatusModal,
  onOpenEditModal,
  onOpenDeleteModal,
}) => {
  if (!visitor) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Rincian Data Pengunjung"
      subtitle="Informasi lengkap kedatangan tamu di PT Greentech Indonesia"
      maxWidth="lg"
    >
      <div className="space-y-5">
        {/* Top Status & ID Box */}
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-brand-surface-muted border border-brand-border/60">
          <div className="flex items-center gap-2">
            <Hash className="w-4 h-4 text-slate-400" />
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">ID Kunjungan</span>
              <span className="font-mono text-xs font-semibold text-brand-text break-all">
                {visitor.id}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {visitor.isSample && (
              <span className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200">
                Data Demo
              </span>
            )}
            <StatusBadge status={visitor.status} />
          </div>
        </div>

        {/* Detail Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-3.5 rounded-xl border border-brand-border bg-white space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-brand-text-muted">
              <User className="w-3.5 h-3.5 text-slate-400" />
              <span>Nama Lengkap</span>
            </div>
            <div className="text-sm font-bold text-brand-text">
              {visitor.fullName}
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-brand-border bg-white space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-brand-text-muted">
              <Building className="w-3.5 h-3.5 text-slate-400" />
              <span>Instansi / Perusahaan</span>
            </div>
            <div className="text-sm font-bold text-brand-text">
              {visitor.institution}
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-brand-border bg-white space-y-1 sm:col-span-2">
            <div className="flex items-center gap-1.5 text-xs text-brand-text-muted">
              <Briefcase className="w-3.5 h-3.5 text-slate-400" />
              <span>Tujuan Kunjungan</span>
            </div>
            <div className="text-sm font-bold text-brand-text">
              {VISIT_PURPOSE_LABELS[visitor.visitPurpose] || visitor.visitPurpose}
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-brand-border bg-slate-50 space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-brand-text-muted">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Waktu Pendaftaran (WIB)</span>
            </div>
            <div className="text-xs font-mono font-semibold text-brand-text">
              {formatWIB(visitor.registeredAt)}
            </div>
            <div className="text-[10px] text-slate-400">(Waktu permanen/immutable)</div>
          </div>

          <div className="p-3.5 rounded-xl border border-brand-border bg-slate-50 space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-brand-text-muted">
              <RotateCw className="w-3.5 h-3.5 text-slate-400" />
              <span>Terakhir Diperbarui (WIB)</span>
            </div>
            <div className="text-xs font-mono font-semibold text-brand-text">
              {formatWIB(visitor.updatedAt)}
            </div>
            <div className="text-[10px] text-slate-400">
              {visitor.updatedAt === visitor.registeredAt ? '(Belum pernah diubah)' : '(Telah diperbarui)'}
            </div>
          </div>
        </div>

        {/* Action Buttons in Detail Modal */}
        <div className="pt-4 border-t border-brand-border/60 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onClose();
                onOpenStatusModal(visitor);
              }}
              className="text-xs text-brand-primary"
            >
              <ArrowRightLeft className="w-3.5 h-3.5 mr-1" />
              <span>Ubah Status</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onClose();
                onOpenEditModal(visitor);
              }}
              className="text-xs"
            >
              <Edit2 className="w-3.5 h-3.5 mr-1" />
              <span>Edit Data</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onClose();
                onOpenDeleteModal(visitor);
              }}
              className="text-xs text-brand-danger hover:bg-red-50"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1" />
              <span>Hapus</span>
            </Button>
          </div>

          <Button variant="secondary" size="sm" onClick={onClose} className="text-xs">
            Tutup
          </Button>
        </div>
      </div>
    </Modal>
  );
};
