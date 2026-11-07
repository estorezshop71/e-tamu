import { FC, useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { QRCodeCard } from '../../components/feature/QRCodeCard';
import { visitorRepository } from '../../data';
import { validateVisitorInput, ValidationResult } from '../../domain/validators';
import { VisitPurpose, VisitPurposeType, VISIT_PURPOSE_LABELS } from '../../domain/constants';
import {
  UserCheck,
  ShieldCheck,
  Clock,
  Sparkles,
  Building,
  Briefcase,
  AlertCircle,
  Truck,
  Users,
  FileText,
  UserPlus,
} from 'lucide-react';

const PURPOSE_ICONS: Record<VisitPurposeType, typeof Users> = {
  [VisitPurpose.MEETING]: Users,
  [VisitPurpose.BUSINESS_VISIT]: Briefcase,
  [VisitPurpose.DELIVERY]: Truck,
  [VisitPurpose.ADMINISTRATION]: FileText,
  [VisitPurpose.INTERVIEW]: UserPlus,
};

export const GuestFormPage: FC = () => {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [institution, setInstitution] = useState('');
  const [visitPurpose, setVisitPurpose] = useState<string>('');
  const [errors, setErrors] = useState<ValidationResult['errors']>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGlobalError(null);

    // 1. Validasi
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
      // 2. Simpan via Repository
      const createdVisitor = await visitorRepository.create({
        fullName: validation.sanitizedData.fullName,
        institution: validation.sanitizedData.institution,
        visitPurpose: validation.sanitizedData.visitPurpose!,
      });

      // 3. Arahkan ke halaman sukses dengan membawa state visitor
      navigate('/success', {
        state: { visitor: createdVisitor },
        replace: true,
      });
    } catch (err: unknown) {
      console.error('Gagal menyimpan pendaftaran tamu:', err);
      const message =
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan sistem saat menyimpan data kunjungan. Silakan coba lagi.';
      setGlobalError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="text-center sm:text-left space-y-2 pb-2 border-b border-brand-border/60">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-brand-accent-fg border border-emerald-200">
          <Sparkles className="w-3.5 h-3.5 text-brand-accent-fg" />
          <span>Selamat Datang di PT Greentech Indonesia</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-text tracking-tight font-heading">
          Pendaftaran Kunjungan Tamu
        </h1>
        <p className="text-sm text-brand-text-muted">
          Mohon lengkapi formulir di bawah ini saat tiba di kantor. Resepsionis kami akan segera memproses kedatangan Anda.
        </p>
      </div>

      {/* Grid Layout: 2 Kolom di Desktop, 1 Kolom di Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Kolom Kiri: Formulir (7 Kolom di Desktop) */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="p-6 sm:p-8 space-y-6">
            {globalError && (
              <div
                role="alert"
                className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 flex items-start gap-3"
              >
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Gagal Menyimpan</p>
                  <p className="text-xs text-red-700 mt-0.5">{globalError}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {/* Field 1: Nama Lengkap */}
              <div className="space-y-1.5">
                <label
                  htmlFor="fullName"
                  className="block text-xs font-bold uppercase tracking-wider text-brand-text"
                >
                  Nama Lengkap <span className="text-brand-danger">*</span>
                </label>
                <div className="relative">
                  <input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.fullName) {
                        setErrors((prev) => ({ ...prev, fullName: undefined }));
                      }
                    }}
                    maxLength={100}
                    placeholder="Contoh: Hendro Wijaya"
                    className={`w-full px-4 py-3 rounded-lg border text-sm text-brand-text placeholder-slate-400 bg-white transition-colors focus:outline-none focus:ring-2 ${
                      errors.fullName
                        ? 'border-brand-danger focus:ring-red-200'
                        : 'border-brand-border focus:border-brand-primary focus:ring-emerald-100'
                    }`}
                    aria-invalid={!!errors.fullName}
                    aria-describedby={errors.fullName ? 'fullName-error' : 'fullName-hint'}
                  />
                </div>
                <div className="flex justify-between items-center text-[11px] text-brand-text-muted">
                  <span id="fullName-hint">Sesuai kartu identitas pengenal (KTP / Paspor / SIM)</span>
                  <span>{fullName.length}/100</span>
                </div>
                {errors.fullName && (
                  <p id="fullName-error" className="text-xs font-medium text-brand-danger flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.fullName}</span>
                  </p>
                )}
              </div>

              {/* Field 2: Instansi / Perusahaan */}
              <div className="space-y-1.5">
                <label
                  htmlFor="institution"
                  className="block text-xs font-bold uppercase tracking-wider text-brand-text"
                >
                  Instansi / Perusahaan <span className="text-brand-danger">*</span>
                </label>
                <div className="relative">
                  <input
                    id="institution"
                    type="text"
                    value={institution}
                    onChange={(e) => {
                      setInstitution(e.target.value);
                      if (errors.institution) {
                        setErrors((prev) => ({ ...prev, institution: undefined }));
                      }
                    }}
                    maxLength={150}
                    placeholder="Contoh: PT Sinar Abadi Energi (atau 'Pribadi')"
                    className={`w-full px-4 py-3 rounded-lg border text-sm text-brand-text placeholder-slate-400 bg-white transition-colors focus:outline-none focus:ring-2 ${
                      errors.institution
                        ? 'border-brand-danger focus:ring-red-200'
                        : 'border-brand-border focus:border-brand-primary focus:ring-emerald-100'
                    }`}
                    aria-invalid={!!errors.institution}
                    aria-describedby={errors.institution ? 'institution-error' : 'institution-hint'}
                  />
                </div>
                <div className="flex justify-between items-center text-[11px] text-brand-text-muted">
                  <span id="institution-hint">Tulis nama perusahaan atau ketik &quot;Pribadi&quot; jika personal</span>
                  <span>{institution.length}/150</span>
                </div>
                {errors.institution && (
                  <p id="institution-error" className="text-xs font-medium text-brand-danger flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.institution}</span>
                  </p>
                )}
              </div>

              {/* Field 3: Tujuan Kunjungan (Tepat 5 Opsi Radio Card) */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-brand-text">
                  Tujuan Kunjungan <span className="text-brand-danger">*</span>
                </label>
                <p className="text-xs text-brand-text-muted">Pilih satu tujuan utama kunjungan Anda:</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {(Object.keys(VisitPurpose) as VisitPurposeType[]).map((purposeKey) => {
                    const isSelected = visitPurpose === purposeKey;
                    const IconComponent = PURPOSE_ICONS[purposeKey];
                    const label = VISIT_PURPOSE_LABELS[purposeKey];

                    return (
                      <label
                        key={purposeKey}
                        className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                          isSelected
                            ? 'border-brand-primary bg-emerald-50/60 ring-2 ring-emerald-600/20 shadow-sm'
                            : 'border-brand-border bg-white hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="visitPurpose"
                          value={purposeKey}
                          checked={isSelected}
                          onChange={() => {
                            setVisitPurpose(purposeKey);
                            if (errors.visitPurpose) {
                              setErrors((prev) => ({ ...prev, visitPurpose: undefined }));
                            }
                          }}
                          className="w-4 h-4 text-brand-primary border-brand-border focus:ring-brand-primary"
                        />
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'bg-brand-primary text-white'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            <IconComponent className="w-3.5 h-3.5" />
                          </div>
                          <span className={`text-xs font-semibold truncate ${
                            isSelected ? 'text-brand-primary' : 'text-brand-text'
                          }`}>
                            {label}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </div>

                {errors.visitPurpose && (
                  <p className="text-xs font-medium text-brand-danger flex items-center gap-1 mt-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.visitPurpose}</span>
                  </p>
                )}
              </div>

              {/* Privacy Notice Disclaimer (D-08) */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-brand-border/60 text-xs text-slate-600 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <p>
                  Data ini dicatat secara digital untuk kepatuhan administrasi dan koordinasi keamanan di lingkungan PT Greentech Indonesia.
                </p>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                size="lg"
                isLoading={isSubmitting}
                className="w-full text-base font-bold shadow-md hover:shadow-lg transition-shadow"
              >
                <UserCheck className="w-5 h-5 mr-2" />
                <span>Kirim Pendaftaran Tamu</span>
              </Button>
            </form>
          </Card>
        </div>

        {/* Kolom Kanan: QR Code Card & Informasi Kunjungan (5 Kolom di Desktop) */}
        <div className="lg:col-span-5 space-y-6">
          <QRCodeCard />

          <Card variant="muted" className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-brand-border">
              <Building className="w-4 h-4 text-brand-primary" />
              <h3 className="text-sm font-bold text-brand-text">Informasi Front Desk</h3>
            </div>

            <div className="space-y-3 text-xs text-brand-text-muted">
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-brand-text">Pencatatan Waktu Real-Time</p>
                  <p>Timestamp otomatis tersimpan dalam zona Waktu Indonesia Barat (WIB).</p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-brand-text">Konfirmasi Resepsionis</p>
                  <p>Setelah mengirim formulir, silakan temui petugas resepsionis di meja depan untuk konfirmasi.</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
