import { LocalStorageVisitorRepository } from '../src/data/localStorageVisitorRepository';
import { VisitorStatus, VisitPurpose } from '../src/domain/constants';
import { Visitor } from '../src/domain/types';

console.log('=== MENJALANKAN UJI PRD §11.2 (Pencarian, Edit, Status & Hapus dengan Log) ===\n');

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

// 1. Pengujian Logika Pencarian
const sampleVisitors: Visitor[] = [
  {
    id: 'v1',
    fullName: 'Hendro Wijaya',
    institution: 'PT Greentech Partner',
    visitPurpose: VisitPurpose.MEETING,
    registeredAt: new Date().toISOString(),
    status: VisitorStatus.WAITING,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'v2',
    fullName: 'Siti Nurhaliza',
    institution: 'Kementerian ESDM',
    visitPurpose: VisitPurpose.ADMINISTRATION,
    registeredAt: new Date().toISOString(),
    status: VisitorStatus.ACCEPTED,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'v3',
    fullName: 'Budi Santoso',
    institution: 'PT Sinar Energi',
    visitPurpose: VisitPurpose.BUSINESS_VISIT,
    registeredAt: new Date().toISOString(),
    status: VisitorStatus.COMPLETED,
    updatedAt: new Date().toISOString(),
  },
];

function filterSearch(list: Visitor[], query: string): Visitor[] {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter(
    (v) => v.fullName.toLowerCase().includes(q) || v.institution.toLowerCase().includes(q)
  );
}

assert('Pencarian kosong: mengembalikan seluruh data', filterSearch(sampleVisitors, '').length === 3);
assert('Pencarian nama "hendro": tepat 1 hasil', filterSearch(sampleVisitors, 'hendro').length === 1);
assert('Pencarian nama UPPERCASE "SITI": tepat 1 hasil (case-insensitive)', filterSearch(sampleVisitors, 'SITI').length === 1);
assert('Pencarian instansi "ESDM": tepat 1 hasil', filterSearch(sampleVisitors, 'ESDM').length === 1);
assert('Pencarian instansi "PT": tepat 2 hasil', filterSearch(sampleVisitors, 'PT').length === 2);
assert('Pencarian tidak cocok "NonExistent": 0 hasil', filterSearch(sampleVisitors, 'NonExistent').length === 0);

// 2. Pengujian Repository: Ubah Status, Edit, Hapus + Log
const storageMock: Record<string, string> = {};
globalThis.localStorage = {
  getItem: (key: string) => storageMock[key] ?? null,
  setItem: (key: string, val: string) => { storageMock[key] = val; },
  removeItem: (key: string) => { delete storageMock[key]; },
  clear: () => { for (const k in storageMock) delete storageMock[k]; },
  length: 0,
  key: () => null,
};

async function runRepoCRUDTests() {
  const repo = new LocalStorageVisitorRepository();

  // Create
  const visitor = await repo.create({
    fullName: 'Anwar Sadat',
    institution: 'PT Mitra Global',
    visitPurpose: VisitPurpose.INTERVIEW,
  });

  const originalRegisteredAt = visitor.registeredAt;

  // Ubah Status ke ACCEPTED
  const updatedStatus1 = await repo.updateStatus(visitor.id, VisitorStatus.ACCEPTED);
  assert('Status berubah ke ACCEPTED', updatedStatus1.status === VisitorStatus.ACCEPTED);
  assert('registeredAt tidak berubah saat ubah status', updatedStatus1.registeredAt === originalRegisteredAt);

  // Ubah Status ke COMPLETED
  const updatedStatus2 = await repo.updateStatus(visitor.id, VisitorStatus.COMPLETED);
  assert('Status berubah ke COMPLETED', updatedStatus2.status === VisitorStatus.COMPLETED);

  // Ubah Status ke REJECTED
  const updatedStatus3 = await repo.updateStatus(visitor.id, VisitorStatus.REJECTED);
  assert('Status berubah ke REJECTED', updatedStatus3.status === VisitorStatus.REJECTED);

  // Edit Data
  const edited = await repo.update(visitor.id, {
    fullName: 'Anwar Sadat M.T.',
    institution: 'PT Mitra Global Sentosa',
    visitPurpose: VisitPurpose.MEETING,
  });
  assert('Edit: nama berhasil diperbarui', edited.fullName === 'Anwar Sadat M.T.');
  assert('Edit: instansi berhasil diperbarui', edited.institution === 'PT Mitra Global Sentosa');
  assert('Edit: tujuan berhasil diperbarui', edited.visitPurpose === VisitPurpose.MEETING);
  assert('Edit: registeredAt tetap sama persis (immutable)', edited.registeredAt === originalRegisteredAt);

  // Hapus tanpa alasan (harus diblokir)
  let failedWithoutReason = false;
  try {
    await repo.delete(visitor.id, '    ');
  } catch {
    failedWithoutReason = true;
  }
  assert('Hapus tanpa alasan: diblokir dan melempar error', failedWithoutReason === true);

  // Hapus dengan alasan sah
  const deleteReason = 'Kandidat meminta penjadwalan ulang wawancara';
  const delLog = await repo.delete(visitor.id, deleteReason);

  assert('Hapus dengan alasan: log berhasil dibuat', delLog.reason === deleteReason);
  assert('Hapus dengan alasan: nama tamu tercatat di log', delLog.visitorName === 'Anwar Sadat M.T.');
  assert('Hapus dengan alasan: data tamu terhapus dari daftar aktif', (await repo.getById(visitor.id)) === null);

  // Verifikasi DeletionLog tersimpan di repository
  const allLogs = await repo.getDeletionLogs();
  assert('DeletionLog tersimpan di storage', allLogs.length > 0);
  assert('DeletionLog memuat ID tamu yang dihapus', allLogs[0].visitorId === visitor.id);
}

runRepoCRUDTests().then(() => {
  console.log(`\n=== Hasil Pengujian: ${passed} Passed, ${failed} Failed ===`);
  if (failed > 0) process.exit(1);
});
