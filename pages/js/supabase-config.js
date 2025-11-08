// Supabase Configuration for MBOA PLACE
// This file contains the public API keys for connecting to Supabase

const SUPABASE_URL = 'https://hmkcidlhlmdwalgjtwcd.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhta2NpZGxobG1kd2FsZ2p0d2NkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIxOTY5ODEsImV4cCI6MjA3Nzc3Mjk4MX0.rJ3J3-uV80fpRNGB5hhUlY5C26r9d6EZyaF_nDDV494';

// Initialize Supabase client
// Note: This requires the Supabase JS library to be loaded
// Add this to your HTML: <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>

let supabase;

// Initialize when Supabase library is loaded
if (typeof window !== 'undefined' && window.supabase) {
  supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { supabase, SUPABASE_URL, SUPABASE_ANON_KEY };
}
