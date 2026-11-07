import { FC, useState, useEffect, FormEvent } from 'react';
import { Visitor } from '../../domain/types';
import { visitorRepository } from '../../data';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { AlertTriangle, Trash2, AlertCircle } from 'lucide-react';

interface DeleteVisitorModalProps {
  visitor: Visitor | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const DeleteVisitorModal: FC<DeleteVisitorModalProps> = ({
  visitor,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (visitor) {
      setReason('');
      setError(null);
    }
  }, [visitor]);

  if (!visitor) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = reason.trim();

    if (!trimmed) {
      setError('Alasan penghapusan wajib diisi.');
      return;
    }

    if (trimmed.length > 500) {
      setError('Alasan penghapusan tidak boleh melebihi 500 karakter.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await visitorRepository.delete(visitor.id, trimmed);
      onSuccess();
      onClose();
    } catch (err: unknown) {
      console.error('Failed to delete visitor:', err);
      setError(
        err instanceof Error ? err.message : 'Terjadi kesalahan sistem saat menghapus data tamu.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const isReasonValid = reason.trim().length > 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Konfirmasi Hapus Data Pengunjung"
      subtitle="Tindakan ini akan memindahkan data ke log penghapusan"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Warning Banner */}
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-brand-danger shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">Peringatan Penghapusan Data</p>
            <p className="text-red-800">
              Data pengunjung atas nama <strong>{visitor.fullName}</strong> ({visitor.institution}) akan dihapus dari daftar aktif.
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-100/70 border border-red-200 text-xs text-brand-danger flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Reason Textarea (Wajib) */}
        <div className="space-y-1.5">
          <label
            htmlFor="delete-reason"
            className="block text-xs font-bold uppercase tracking-wider text-brand-text"
          >
            Alasan Penghapusan <span className="text-brand-danger">* (Wajib)</span>
          </label>
          <textarea
            id="delete-reason"
            rows={3}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError(null);
            }}
            maxLength={500}
            placeholder="Contoh: Tamu membatalkan kunjungan atau data pendaftaran ganda (duplikat)..."
            className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-brand-text bg-white focus:outline-none focus:ring-2 ${
              error
                ? 'border-brand-danger focus:ring-red-100'
                : 'border-brand-border focus:border-brand-danger focus:ring-red-50'
            }`}
          />
          <div className="flex items-center justify-between text-[11px] text-brand-text-muted">
            <span>Alasan akan dicatat pada Deletion Log lokal</span>
            <span>{reason.length}/500</span>
          </div>
        </div>

        <div className="pt-4 border-t border-brand-border flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting}
            className="text-xs"
          >
            Batal
          </Button>
          <Button
            type="submit"
            variant="danger"
            size="sm"
            disabled={!isReasonValid || isSubmitting}
            isLoading={isSubmitting}
            className="text-xs font-semibold"
          >
            <Trash2 className="w-3.5 h-3.5 mr-1" />
            <span>Hapus Data Tamu</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
};
