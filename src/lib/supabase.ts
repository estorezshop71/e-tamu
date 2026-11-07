import { createClient, SupabaseClient } from '@supabase/supabase-js';

function getEnvVar(key: string): string | undefined {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key] !== undefined) {
    return import.meta.env[key];
  }
  if (typeof process !== 'undefined' && process.env && process.env[key] !== undefined) {
    return process.env[key];
  }
  return undefined;
}

const DEFAULT_SUPABASE_URL = 'https://enlnianolidjoqjottav.supabase.co';
const DEFAULT_SUPABASE_KEY = 'sb_publishable_qKjk82yDEbN6PO1kb_cmcg_xn1Lir1-';

const supabaseUrl = getEnvVar('VITE_SUPABASE_URL') || DEFAULT_SUPABASE_URL;
const supabaseKey =
  getEnvVar('VITE_SUPABASE_PUBLISHABLE_KEY') ||
  getEnvVar('VITE_SUPABASE_ANON_KEY') ||
  DEFAULT_SUPABASE_KEY;

export function isSupabaseConfigured(): boolean {
  return !!supabaseUrl && !!supabaseKey && supabaseUrl.startsWith('https://');
}

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (!client) {
    client = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  return client;
}

export const supabase = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseKey)
  : (null as unknown as SupabaseClient);
