import { isSupabaseConfigured } from '../lib/supabase';
import { visitorRepository as localRepo, LocalStorageVisitorRepository } from './localStorageVisitorRepository';
import { supabaseVisitorRepository, SupabaseVisitorRepository } from './supabaseVisitorRepository';
import { VisitorRepository } from './VisitorRepository';

function getEnvVar(key: string): string | undefined {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key] !== undefined) {
    return import.meta.env[key];
  }
  if (typeof process !== 'undefined' && process.env && process.env[key] !== undefined) {
    return process.env[key];
  }
  return undefined;
}

const provider = getEnvVar('VITE_STORAGE_PROVIDER') || 'supabase';

export const isUsingSupabase = (provider === 'supabase' || !provider) && isSupabaseConfigured();

export const visitorRepository: VisitorRepository = isUsingSupabase
  ? supabaseVisitorRepository
  : localRepo;

export {
  type VisitorRepository,
  LocalStorageVisitorRepository,
  SupabaseVisitorRepository,
  localRepo,
  supabaseVisitorRepository,
};
