import { LocalStorageVisitorRepository } from '../src/data/localStorageVisitorRepository';
import { STORAGE_KEYS } from '../src/domain/constants';

console.log('=== MENJALANKAN UJI PRD §10 & KETAHANAN LOCALSTORAGE (Tahap 5) ===\n');

let passed = 0;
let failed = 0;

function assert(desc: string, condition: boolean) {
  if (condition) {
    console.log(`[PASS] ${desc}`);
    passed++;
  } else {
    console.error(`[FAIL] ${desc}`);
    failed++;
  }
}

// 1. Pengujian Ketahanan Data Korup di LocalStorage
const storageMock: Record<string, string> = {};
globalThis.localStorage = {
  getItem: (key: string) => storageMock[key] ?? null,
  setItem: (key: string, val: string) => { storageMock[key] = val; },
  removeItem: (key: string) => { delete storageMock[key]; },
  clear: () => { for (const k in storageMock) delete storageMock[k]; },
  length: 0,
  key: () => null,
};

async function runResilienceTests() {
  const repo = new LocalStorageVisitorRepository();

  // A. JSON Tidak Valid (Syntax Error)
  storageMock[STORAGE_KEYS.VISITORS] = '{ invalid json :::';
  const corruptResult = await repo.getAll();
  assert('Data JSON korup: tidak crash dan mengembalikan array kosong', Array.isArray(corruptResult) && corruptResult.length === 0);

  // B. JSON Valid tetapi Bukan Array
  storageMock[STORAGE_KEYS.VISITORS] = JSON.stringify({ message: 'not an array' });
  const nonArrayResult = await repo.getAll();
  assert('Data non-array: tidak crash dan mengembalikan array kosong', Array.isArray(nonArrayResult) && nonArrayResult.length === 0);

  // C. Array dengan item tidak lengkap (data rusak parsial)
  storageMock[STORAGE_KEYS.VISITORS] = JSON.stringify([
    { id: '1', fullName: 'Valid Tamu', institution: 'PT Valid', visitPurpose: 'MEETING', registeredAt: new Date().toISOString(), status: 'WAITING', updatedAt: new Date().toISOString() },
    { id: '2', fullName: 'Broken Tamu' }, // Tidak lengkap
    'random string in array',
    null,
  ]);
  const filteredCorruptResult = await repo.getAll();
  assert('Array parsial korup: item tidak valid difilter dan hanya 1 item sah tersisa', filteredCorruptResult.length === 1 && filteredCorruptResult[0].fullName === 'Valid Tamu');

  // D. Simulasi Memori Penuh (QuotaExceededError)
  const quotaStorageMock: Record<string, string> = {
    [STORAGE_KEYS.SCHEMA_VERSION]: '1',
    [STORAGE_KEYS.VISITORS]: JSON.stringify([]),
    [STORAGE_KEYS.DELETION_LOGS]: JSON.stringify([]),
  };

  globalThis.localStorage = {
    getItem: (key: string) => quotaStorageMock[key] ?? null,
    setItem: () => {
      const err = new DOMException('Quota exceeded', 'QuotaExceededError');
      throw err;
    },
    removeItem: (key: string) => { delete quotaStorageMock[key]; },
    clear: () => {},
    length: 0,
    key: () => null,
  };

  const quotaRepo = new LocalStorageVisitorRepository();
  let quotaErrorThrown = false;
  let quotaErrorMessage = '';

  try {
    await quotaRepo.create({
      fullName: 'Tamu Baru',
      institution: 'PT Kuota Penuh',
      visitPurpose: 'MEETING' as any,
    });
  } catch (err: any) {
    quotaErrorThrown = true;
    quotaErrorMessage = err.message;
  }

  assert('QuotaExceededError: ditangkap dan melempar pesan ramah pengguna', quotaErrorThrown === true);
  assert('QuotaExceededError: pesan memuat instruksi memori penuh', quotaErrorMessage.includes('penyimpanan browser') && quotaErrorMessage.includes('penuh'));
}

runResilienceTests().then(() => {
  console.log(`\n=== Hasil Pengujian Ketahanan: ${passed} Passed, ${failed} Failed ===`);
  if (failed > 0) process.exit(1);
});
