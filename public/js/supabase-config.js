/**
 * Supabase Configuration - Centralized
 * Uses environment variables for security
 */

// Get environment variables
const SUPABASE_URL = import.meta.env?.VITE_SUPABASE_URL || 'https://hmkcidlhlmdwalgjtwcd.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env?.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhta2NpZGxobG1kd2FsZ2p0d2NkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIxOTY5ODEsImV4cCI6MjA3Nzc3Mjk4MX0.rJ3J3-uV80fpRNGB5hhUlY5C26r9d6EZyaF_nDDV494';

// Initialize Supabase client (singleton)
let supabaseClient = null;

export const initSupabase = () => {
  if (supabaseClient) {
    return supabaseClient;
  }

  if (typeof window !== 'undefined' && window.supabase) {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });
    return supabaseClient;
  }

  throw new Error('Supabase library not loaded. Please include the CDN script.');
};

export const getSupabase = () => {
  if (!supabaseClient) {
    return initSupabase();
  }
  return supabaseClient;
};

// Export configuration
export const config = {
  url: SUPABASE_URL,
  isConfigured: !!(SUPABASE_URL && SUPABASE_ANON_KEY),
};
