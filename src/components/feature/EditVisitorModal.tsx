import { FC, useState, useEffect, FormEvent } from 'react';
import { Visitor } from '../../domain/types';
import { VisitPurpose, VisitPurposeType, VISIT_PURPOSE_LABELS } from '../../domain/constants';
import { validateVisitorInput, ValidationResult } from '../../domain/validators';
import { visitorRepository } from '../../data';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { AlertCircle, Check } from 'lucide-react';

interface EditVisitorModalProps {
  visitor: Visitor | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const EditVisitorModal: FC<EditVisitorModalProps> = ({
  visitor,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [fullName, setFullName] = useState('');
  const [institution, setInstitution] = useState('');
  const [visitPurpose, setVisitPurpose] = useState<string>('');
  const [errors, setErrors] = useState<ValidationResult['errors']>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (visitor) {
      setFullName(visitor.fullName);
      setInstitution(visitor.institution);
      setVisitPurpose(visitor.visitPurpose);
      setErrors({});
      setServerError(null);
    }
  }, [visitor]);

  if (!visitor) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const validation = validateVisitorInput({
      fullName,
      institution,
      visitPurpose,
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      await visitorRepository.update(visitor.id, {
        fullName: validation.sanitizedData.fullName,
        institution: validation.sanitizedData.institution,
        visitPurpose: validation.sanitizedData.visitPurpose!,
      });
      onSuccess();
      onClose();
    } catch (err: unknown) {
      console.error('Failed to update visitor:', err);
      setServerError(
        err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan perubahan data tamu.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Data Pengunjung"
      subtitle={`Perbarui rincian pendaftaran untuk ${visitor.fullName}`}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {serverError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        {/* Nama Lengkap */}
        <div className="space-y-1">
          <label
            htmlFor="edit-fullName"
            className="block text-xs font-bold uppercase tracking-wider text-brand-text"
          >
            Nama Lengkap <span className="text-brand-danger">*</span>
          </label>
          <input
            id="edit-fullName"
            type="text"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
            }}
            maxLength={100}
            className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-brand-text bg-white focus:outline-none focus:ring-2 ${
              errors.fullName
                ? 'border-brand-danger focus:ring-red-100'
                : 'border-brand-border focus:border-brand-primary focus:ring-emerald-100'
            }`}
          />
          {errors.fullName && (
            <p className="text-xs text-brand-danger mt-1">{errors.fullName}</p>
          )}
        </div>

        {/* Instansi / Perusahaan */}
        <div className="space-y-1">
          <label
            htmlFor="edit-institution"
            className="block text-xs font-bold uppercase tracking-wider text-brand-text"
          >
            Instansi / Perusahaan <span className="text-brand-danger">*</span>
          </label>
          <input
            id="edit-institution"
            type="text"
            value={institution}
            onChange={(e) => {
              setInstitution(e.target.value);
              if (errors.institution) setErrors((prev) => ({ ...prev, institution: undefined }));
            }}
            maxLength={150}
            className={`w-full px-3.5 py-2.5 rounded-lg border text-sm text-brand-text bg-white focus:outline-none focus:ring-2 ${
              errors.institution
                ? 'border-brand-danger focus:ring-red-100'
                : 'border-brand-border focus:border-brand-primary focus:ring-emerald-100'
            }`}
          />
          {errors.institution && (
            <p className="text-xs text-brand-danger mt-1">{errors.institution}</p>
          )}
        </div>

        {/* Tujuan Kunjungan */}
        <div className="space-y-1">
          <label
            htmlFor="edit-purpose"
            className="block text-xs font-bold uppercase tracking-wider text-brand-text"
          >
            Tujuan Kunjungan <span className="text-brand-danger">*</span>
          </label>
          <select
            id="edit-purpose"
            value={visitPurpose}
            onChange={(e) => {
              setVisitPurpose(e.target.value);
              if (errors.visitPurpose) setErrors((prev) => ({ ...prev, visitPurpose: undefined }));
            }}
            className="w-full px-3.5 py-2.5 rounded-lg border border-brand-border text-sm text-brand-text bg-white focus:outline-none focus:ring-2 focus:ring-emerald-100 focus:border-brand-primary"
          >
            {(Object.keys(VisitPurpose) as VisitPurposeType[]).map((purposeKey) => (
              <option key={purposeKey} value={purposeKey}>
                {VISIT_PURPOSE_LABELS[purposeKey]}
              </option>
            ))}
          </select>
          {errors.visitPurpose && (
            <p className="text-xs text-brand-danger mt-1">{errors.visitPurpose}</p>
          )}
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
            size="sm"
            isLoading={isSubmitting}
            className="text-xs font-semibold"
          >
            <Check className="w-3.5 h-3.5 mr-1" />
            <span>Simpan Perubahan</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
};
