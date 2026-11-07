import { FC, useState, useEffect } from 'react';
import { Visitor, VisitorStatusType } from '../../domain/types';
import { VisitorStatus } from '../../domain/constants';
import { visitorRepository } from '../../data';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { StatusBadge } from '../ui/Badge';
import { Check, AlertCircle } from 'lucide-react';

interface ChangeStatusModalProps {
  visitor: Visitor | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const ChangeStatusModal: FC<ChangeStatusModalProps> = ({
  visitor,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [selectedStatus, setSelectedStatus] = useState<VisitorStatusType>(
    visitor?.status || VisitorStatus.WAITING
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visitor) {
      setSelectedStatus(visitor.status);
      setError(null);
    }
  }, [visitor]);

  if (!visitor) return null;

  const handleSubmit = async () => {
    if (selectedStatus === visitor.status) {
      onClose();
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await visitorRepository.updateStatus(visitor.id, selectedStatus);
      onSuccess();
      onClose();
    } catch (err: unknown) {
      console.error('Failed to update status:', err);
      setError(err instanceof Error ? err.message : 'Gagal memperbarui status pengunjung.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const statusOptions: { value: VisitorStatusType; desc: string }[] = [
    {
      value: VisitorStatus.WAITING,
      desc: 'Tamu baru tiba dan sedang menunggu konfirmasi resepsionis/karyawan.',
    },
    {
      value: VisitorStatus.ACCEPTED,
      desc: 'Tamu telah diterima dan sedang berada di dalam area kantor / ruang meeting.',
    },
    {
      value: VisitorStatus.COMPLETED,
      desc: 'Pertemuan atau urusan telah selesai dan tamu telah meninggalkan area.',
    },
    {
      value: VisitorStatus.REJECTED,
      desc: 'Kunjungan tidak dapat diterima atau dibatalkan oleh pihak kantor.',
    },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Ubah Status Kunjungan"
      subtitle={`Perbarui status kedatangan untuk ${visitor.fullName}`}
      maxWidth="md"
    >
      <div className="space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-2">
          {statusOptions.map((opt) => {
            const isSelected = selectedStatus === opt.value;
            const isCurrent = visitor.status === opt.value;

            return (
              <label
                key={opt.value}
                className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-brand-primary bg-emerald-50/50 ring-2 ring-brand-primary/20 shadow-sm'
                    : 'border-brand-border bg-white hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="statusOption"
                  value={opt.value}
                  checked={isSelected}
                  onChange={() => setSelectedStatus(opt.value)}
                  className="w-4 h-4 text-brand-primary mt-1 focus:ring-brand-primary"
                />
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={opt.value} />
                    {isCurrent && (
                      <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                        Status Saat Ini
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-brand-text-muted leading-relaxed">
                    {opt.desc}
                  </p>
                </div>
              </label>
            );
          })}
        </div>

        <div className="pt-4 border-t border-brand-border flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting}
            className="text-xs"
          >
            Batal
          </Button>
          <Button
            size="sm"
            onClick={handleSubmit}
            isLoading={isSubmitting}
            className="text-xs font-semibold"
          >
            <Check className="w-3.5 h-3.5 mr-1" />
            <span>Simpan Perubahan</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
};
