import { validateVisitorInput } from '../src/domain/validators';
import { VisitPurpose, VisitorStatus } from '../src/domain/constants';
import { formatWIB, formatTimeWIB, isTodayWIB } from '../src/lib/datetime';
import { LocalStorageVisitorRepository } from '../src/data/localStorageVisitorRepository';

console.log('=== MENJALANKAN UJI PRD §11.1 (Formulir Publik & Repository) ===\n');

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

// 1. Submit dengan semua field kosong
const test1 = validateVisitorInput({});
assert('Field kosong semua: isValid === false', test1.isValid === false);
assert('Field kosong semua: fullName error ada', !!test1.errors.fullName);
assert('Field kosong semua: institution error ada', !!test1.errors.institution);
assert('Field kosong semua: visitPurpose error ada', !!test1.errors.visitPurpose);

// 2. Submit dengan nama kosong
const test2 = validateVisitorInput({ fullName: '   ', institution: 'PT Greentech', visitPurpose: VisitPurpose.MEETING });
assert('Nama kosong: isValid === false', test2.isValid === false);
assert('Nama kosong: error fullName muncul', !!test2.errors.fullName);
assert('Nama kosong: error institution tidak muncul', !test2.errors.institution);

// 3. Submit dengan instansi kosong
const test3 = validateVisitorInput({ fullName: 'Budi Santoso', institution: '   ', visitPurpose: VisitPurpose.MEETING });
assert('Instansi kosong: isValid === false', test3.isValid === false);
assert('Instansi kosong: error institution muncul', !!test3.errors.institution);

// 4. Submit tanpa memilih tujuan
const test4 = validateVisitorInput({ fullName: 'Budi Santoso', institution: 'PT Mitra', visitPurpose: '' });
assert('Tujuan kosong: isValid === false', test4.isValid === false);
assert('Tujuan kosong: error visitPurpose muncul', !!test4.errors.visitPurpose);

// 5. Submit dengan tujuan tidak valid
const test5 = validateVisitorInput({ fullName: 'Budi Santoso', institution: 'PT Mitra', visitPurpose: 'INVALID_ENUM' });
assert('Tujuan invalid: isValid === false', test5.isValid === false);

// 6. Submit dengan data valid (dengan spasi ganda)
const test6 = validateVisitorInput({
  fullName: '  Hendro    Wijaya  ',
  institution: '  PT   Sinar  Abadi ',
  visitPurpose: VisitPurpose.BUSINESS_VISIT,
});
assert('Data valid: isValid === true', test6.isValid === true);
assert('Sanitasi nama: spasi dirapikan ("Hendro Wijaya")', test6.sanitizedData.fullName === 'Hendro Wijaya');
assert('Sanitasi instansi: spasi dirapikan ("PT Sinar Abadi")', test6.sanitizedData.institution === 'PT Sinar Abadi');
assert('Tujuan terpilih: BUSINESS_VISIT', test6.sanitizedData.visitPurpose === VisitPurpose.BUSINESS_VISIT);

// 7. Pengujian Waktu WIB
const now = new Date().toISOString();
const formattedWIB = formatWIB(now);
const timeWIB = formatTimeWIB(now);
const todayCheck = isTodayWIB(now);

assert('Format WIB menghasilkan string terformat', typeof formattedWIB === 'string' && formattedWIB.length > 5);
assert('Format jam WIB berakhiran WIB', timeWIB.endsWith('WIB'));
assert('Waktu saat ini terdeteksi sebagai hari ini di zona WIB', todayCheck === true);

// 8. Pengujian Repository LocalStorage (Mocking Storage)
const storageMock: Record<string, string> = {};
globalThis.localStorage = {
  getItem: (key: string) => storageMock[key] ?? null,
  setItem: (key: string, val: string) => { storageMock[key] = val; },
  removeItem: (key: string) => { delete storageMock[key]; },
  clear: () => { for (const k in storageMock) delete storageMock[k]; },
  length: 0,
  key: () => null,
};

async function testRepository() {
  const repo = new LocalStorageVisitorRepository();

  // Test create
  const created = await repo.create({
    fullName: 'Rian Pratama',
    institution: 'PT Logistik Cepat',
    visitPurpose: VisitPurpose.DELIVERY,
  });

  assert('Repo Create: status awal WAITING', created.status === VisitorStatus.WAITING);
  assert('Repo Create: registeredAt adalah ISO string valid', !isNaN(new Date(created.registeredAt).getTime()));
  assert('Repo Create: isSample false', created.isSample === false);
  assert('Repo Create: id diisi UUID', typeof created.id === 'string' && created.id.length > 10);

  // Test getById
  const fetched = await repo.getById(created.id);
  assert('Repo GetById: data berhasil diambil', fetched?.fullName === 'Rian Pratama');

  // Test update status
  const updated = await repo.updateStatus(created.id, VisitorStatus.ACCEPTED);
  assert('Repo UpdateStatus: status berubah jadi ACCEPTED', updated.status === VisitorStatus.ACCEPTED);
  assert('Repo Immutability: registeredAt tidak berubah saat update status', updated.registeredAt === created.registeredAt);

  // Test update data
  const updatedData = await repo.update(created.id, { institution: 'PT Logistik Express' });
  assert('Repo Update: instansi berubah', updatedData.institution === 'PT Logistik Express');
  assert('Repo Immutability: registeredAt tetap sama setelah update data', updatedData.registeredAt === created.registeredAt);

  // Test delete with empty reason (harus error)
  let deleteErrorThrown = false;
  try {
    await repo.delete(created.id, '   ');
  } catch {
    deleteErrorThrown = true;
  }
  assert('Repo Delete tanpa alasan: diblokir dan melempar error', deleteErrorThrown === true);

  // Test delete with valid reason
  const delLog = await repo.delete(created.id, 'Kunjungan dibatalkan oleh tamu');
  assert('Repo Delete dengan alasan: deletion log tercatat', delLog.reason === 'Kunjungan dibatalkan oleh tamu');
  assert('Repo Delete: data tamu dihapus dari daftar aktif', (await repo.getById(created.id)) === null);
}

testRepository().then(() => {
  console.log(`\n=== Hasil Pengujian: ${passed} Passed, ${failed} Failed ===`);
  if (failed > 0) process.exit(1);
});
