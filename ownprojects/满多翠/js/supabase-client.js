/* The Pages workflow generates this file from repository variables. */
window.SUPABASE_CONFIG = window.SUPABASE_CONFIG || {
  url: '',
  publishableKey: '',
};

window.createSupabaseClient = function () {
  const config = window.SUPABASE_CONFIG;
  if (!config.url || !config.publishableKey || !window.supabase?.createClient) return null;
  return window.supabase.createClient(config.url, config.publishableKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
};
