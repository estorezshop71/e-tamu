import { VisitPurpose, VisitPurposeType } from './constants';

export interface VisitorInput {
  fullName: string;
  institution: string;
  visitPurpose: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: {
    fullName?: string;
    institution?: string;
    visitPurpose?: string;
  };
  sanitizedData: {
    fullName: string;
    institution: string;
    visitPurpose: VisitPurposeType | null;
  };
}

/**
 * Merapikan string: membuang spasi depan/belakang dan merapatkan spasi berulang di tengah
 */
export function sanitizeString(val: string): string {
  return val.replace(/\s+/g, ' ').trim();
}

/**
 * Validasi dan sanitasi input pengunjung
 */
export function validateVisitorInput(input: Partial<VisitorInput>): ValidationResult {
  const errors: ValidationResult['errors'] = {};

  const rawName = typeof input.fullName === 'string' ? input.fullName : '';
  const fullName = sanitizeString(rawName);

  const rawInstitution = typeof input.institution === 'string' ? input.institution : '';
  const institution = sanitizeString(rawInstitution);

  const rawPurpose = input.visitPurpose || '';

  // 1. Validasi Nama Lengkap
  if (!fullName) {
    errors.fullName = 'Nama lengkap wajib diisi.';
  } else if (fullName.length > 100) {
    errors.fullName = 'Nama lengkap tidak boleh lebih dari 100 karakter.';
  }

  // 2. Validasi Instansi / Perusahaan
  if (!institution) {
    errors.institution = 'Nama instansi atau perusahaan wajib diisi.';
  } else if (institution.length > 150) {
    errors.institution = 'Nama instansi tidak boleh lebih dari 150 karakter.';
  }

  // 3. Validasi Tujuan Kunjungan
  const validPurposes = Object.values(VisitPurpose) as string[];
  let visitPurpose: VisitPurposeType | null = null;

  if (!rawPurpose) {
    errors.visitPurpose = 'Tujuan kunjungan wajib dipilih.';
  } else if (!validPurposes.includes(rawPurpose)) {
    errors.visitPurpose = 'Pilihan tujuan kunjungan tidak valid.';
  } else {
    visitPurpose = rawPurpose as VisitPurposeType;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitizedData: {
      fullName,
      institution,
      visitPurpose,
    },
  };
}
