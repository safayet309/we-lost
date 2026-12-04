
/**
 * We Lost — Supabase Client
 * Phase 10: Supabase Integration
 *
 * Publishable key is designed for frontend use.
 * Never put a Secret or service_role key here.
 */

(function () {
  "use strict";

  const SUPABASE_URL = "https://hqcukojksfuijnvyibmm.supabase.co";

  const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_ROZHi4-k221QCtr715h8_A_eqJ3sCGL";

  // Check whether Supabase SDK is loaded.
  if (!window.supabase || !window.supabase.createClient) {
    console.error(
      "Supabase SDK not found. Load the Supabase CDN before this file."
    );
    return;
  }

  // Create the Supabase client.
  const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    }
  );

  // Make client available to other project scripts.
  window.WeLostSupabase = supabaseClient;

  console.info("We Lost: Supabase client initialized.");
})();
