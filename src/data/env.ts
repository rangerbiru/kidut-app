export const env = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
  powersyncUrl: process.env.EXPO_PUBLIC_POWERSYNC_URL ?? '',
};
export const isServerConfigured = !!(env.supabaseUrl && env.supabaseAnonKey);
export const isSyncConfigured = isServerConfigured && !!env.powersyncUrl;
