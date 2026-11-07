import { loginAdmin, logoutAdmin, isAdminAuthenticated, getAdminSession } from '../src/lib/auth';
import { calculateTodayStats } from '../src/domain/stats';
import { VisitorStatus, VisitPurpose } from '../src/domain/constants';
import { Visitor } from '../src/domain/types';

console.log('=== MENJALANKAN UJI PRD §11.2 (Autentikasi Demo & Statistik Dashboard) ===\n');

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

// Setup mock browser localStorage & environment
process.env.VITE_STORAGE_PROVIDER = 'local';
process.env.VITE_DEMO_ADMIN_USERNAME = 'admin';
process.env.VITE_DEMO_ADMIN_PASSWORD = 'admin';

const storageMock: Record<string, string> = {};
globalThis.localStorage = {
  getItem: (key: string) => storageMock[key] ?? null,
  setItem: (key: string, val: string) => { storageMock[key] = val; },
  removeItem: (key: string) => { delete storageMock[key]; },
  clear: () => { for (const k in storageMock) delete storageMock[k]; },
  length: 0,
  key: () => null,
};

async function runTests() {
  // 1. Pengujian Autentikasi Demo Admin
  // Pastikan awal belum login
  logoutAdmin();
  assert('Awal: belum terautentikasi', isAdminAuthenticated() === false);

  // Login dengan username salah
  const failUser = await loginAdmin('wronguser', 'admin');
  assert('Login user salah: ditolak', failUser.success === false);
  assert('Login user salah: auth state tetap false', isAdminAuthenticated() === false);

  // Login dengan password salah
  const failPass = await loginAdmin('admin', 'wrongpass');
  assert('Login password salah: ditolak', failPass.success === false);
  assert('Login password salah: auth state tetap false', isAdminAuthenticated() === false);

  // Login dengan kredensial benar
  const successLogin = await loginAdmin('admin', 'admin');
  assert('Login benar: berhasil', successLogin.success === true);
  assert('Login benar: auth state menjadi true', isAdminAuthenticated() === true);

  // Periksa isi sesi
  const session = getAdminSession();
  assert('Sesi tersimpan: username admin', session?.username === 'admin');
  assert('Sesi tersimpan: memiliki expiresAt', typeof session?.expiresAt === 'string');
  assert('Sesi tersimpan: belum kedaluwarsa', new Date(session!.expiresAt).getTime() > Date.now());

  // Logout
  logoutAdmin();
  assert('Setelah logout: auth state kembali false', isAdminAuthenticated() === false);
  assert('Setelah logout: getAdminSession menghasilkan null', getAdminSession() === null);

  // Pengujian sesi kedaluwarsa
  storageMock['etamu_admin_session_v1'] = JSON.stringify({
    username: 'admin',
    loggedInAt: new Date(Date.now() - 3600000 * 10).toISOString(),
    expiresAt: new Date(Date.now() - 3600000).toISOString(), // 1 jam lalu
  });
  assert('Sesi kedaluwarsa: isAdminAuthenticated mengembalikan false', isAdminAuthenticated() === false);
  assert('Sesi kedaluwarsa: session otomatis dibersihkan', storageMock['etamu_admin_session_v1'] === undefined);

  // 2. Pengujian Perhitungan Statistik Hari Ini (WIB)
  const nowWIB = new Date().toISOString();
  const yesterdayWIB = new Date(Date.now() - 3600000 * 25).toISOString();

  const mockVisitors: Visitor[] = [
    // 3 Pengunjung Hari Ini
    {
      id: '1',
      fullName: 'Tamu 1',
      institution: 'PT A',
      visitPurpose: VisitPurpose.MEETING,
      registeredAt: nowWIB,
      status: VisitorStatus.WAITING,
      updatedAt: nowWIB,
    },
    {
      id: '2',
      fullName: 'Tamu 2',
      institution: 'PT B',
      visitPurpose: VisitPurpose.DELIVERY,
      registeredAt: nowWIB,
      status: VisitorStatus.ACCEPTED,
      updatedAt: nowWIB,
    },
    {
      id: '3',
      fullName: 'Tamu 3',
      institution: 'PT C',
      visitPurpose: VisitPurpose.BUSINESS_VISIT,
      registeredAt: nowWIB,
      status: VisitorStatus.COMPLETED,
      updatedAt: nowWIB,
    },
    // 1 Pengunjung Kemarin (tidak boleh dihitung di statistik hari ini)
    {
      id: '4',
      fullName: 'Tamu Kemarin',
      institution: 'PT D',
      visitPurpose: VisitPurpose.ADMINISTRATION,
      registeredAt: yesterdayWIB,
      status: VisitorStatus.ACCEPTED,
      updatedAt: yesterdayWIB,
    },
  ];

  const stats = calculateTodayStats(mockVisitors);

  assert('Statistik: todayTotal tepat 3 (tamu kemarin tidak dihitung)', stats.todayTotal === 3);
  assert('Statistik: todayWaiting tepat 1', stats.todayWaiting === 1);
  assert('Statistik: todayAccepted tepat 1', stats.todayAccepted === 1);
  assert('Statistik: todayCompleted tepat 1', stats.todayCompleted === 1);
  assert('Statistik: todayRejected tepat 0', stats.todayRejected === 0);

  console.log(`\n=== Hasil Pengujian: ${passed} Passed, ${failed} Failed ===`);
  if (failed > 0) process.exit(1);
}

runTests().catch((err) => {
  console.error('Test error:', err);
  process.exit(1);
});
