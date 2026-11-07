import { AdminSession } from '../domain/types';
import { STORAGE_KEYS } from '../domain/constants';
import { getSupabaseClient } from './supabase';

const SESSION_DURATION_HOURS = 8;

export interface AuthResult {
  success: boolean;
  error?: string;
  user?: {
    id: string;
    username: string;
    fullName: string;
    role: string;
  };
}

function getEnvVar(key: string): string | undefined {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key] !== undefined) {
    return import.meta.env[key];
  }
  if (typeof process !== 'undefined' && process.env && process.env[key] !== undefined) {
    return process.env[key];
  }
  return undefined;
}

/**
 * Mengambil sesi admin aktif jika ada dan belum kedaluwarsa
 */
export function getAdminSession(): AdminSession | null {
  if (typeof localStorage === 'undefined') return null;

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ADMIN_SESSION);
    if (!raw) return null;

    const session: AdminSession = JSON.parse(raw);
    if (!session || !session.expiresAt) return null;

    // Periksa apakah sesi telah kedaluwarsa
    if (new Date(session.expiresAt).getTime() <= Date.now()) {
      logoutAdmin();
      return null;
    }

    return session;
  } catch (err) {
    console.error('Error parsing admin session:', err);
    logoutAdmin();
    return null;
  }
}

/**
 * Memeriksa status login admin
 */
export function isAdminAuthenticated(): boolean {
  return getAdminSession() !== null;
}

/**
 * Proses login admin (mendukung Supabase Auth / RPC authenticate_admin & fallback offline)
 */
export async function loginAdmin(usernameInput: string, passwordInput: string): Promise<AuthResult> {
  const cleanUser = usernameInput.trim();
  const cleanPass = passwordInput.trim();

  if (!cleanUser || !cleanPass) {
    return {
      success: false,
      error: 'Username dan kata sandi wajib diisi.',
    };
  }

  const provider = getEnvVar('VITE_STORAGE_PROVIDER');
  const supabase = provider === 'supabase' ? getSupabaseClient() : null;

  // 1. Jika terhubung ke Supabase, gunakan autentikasi database Supabase
  if (supabase) {
    try {
      const { data, error } = await supabase.rpc('authenticate_admin', {
        p_username: cleanUser,
        p_password: cleanPass,
      });

      if (error) {
        console.error('Supabase authentication RPC error:', error);
        return {
          success: false,
          error: `Gagal memproses autentikasi di Supabase: ${error.message}`,
        };
      }

      if (!data || data.length === 0) {
        return {
          success: false,
          error: 'Username atau kata sandi salah, atau akun nonaktif.',
        };
      }

      const authenticatedUser = data[0];
      const now = new Date();
      const expiresAt = new Date(now.getTime() + SESSION_DURATION_HOURS * 3600 * 1000);

      const session: AdminSession = {
        username: authenticatedUser.username,
        fullName: authenticatedUser.full_name,
        role: authenticatedUser.role,
        loggedInAt: now.toISOString(),
        expiresAt: expiresAt.toISOString(),
      };

      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, JSON.stringify(session));
      }

      return {
        success: true,
        user: {
          id: authenticatedUser.id,
          username: authenticatedUser.username,
          fullName: authenticatedUser.full_name,
          role: authenticatedUser.role,
        },
      };
    } catch (err) {
      console.error('Supabase auth network error:', err);
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Terjadi kesalahan saat menghubungi server autentikasi.',
      };
    }
  }

  // 2. Fallback Offline / Local Mode (untuk unit testing atau saat tanpa internet)
  const configuredUser = getEnvVar('VITE_DEMO_ADMIN_USERNAME');
  const configuredPass = getEnvVar('VITE_DEMO_ADMIN_PASSWORD');

  if (configuredUser && configuredPass && cleanUser === configuredUser && cleanPass === configuredPass) {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + SESSION_DURATION_HOURS * 3600 * 1000);

    const session: AdminSession = {
      username: cleanUser,
      fullName: 'Administrator Lokal',
      role: 'Administrator',
      loggedInAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
    };

    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, JSON.stringify(session));
      } catch (err) {
        console.error('Failed to store admin session:', err);
      }
    }

    return { success: true };
  }

  return {
    success: false,
    error: 'Username atau kata sandi tidak sesuai. Silakan periksa kembali.',
  };
}

/**
 * Keluar dari sesi admin
 */
export function logoutAdmin(): void {
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
    } catch (err) {
      console.error('Failed to clear admin session:', err);
    }
  }
}
