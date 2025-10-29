export const envClient = {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
};

export function validateEnvClient() {
  const missing: string[] = [];
  if (!envClient.NEXT_PUBLIC_SUPABASE_URL) missing.push('NEXT_PUBLIC_SUPABASE_URL');
  if (!envClient.NEXT_PUBLIC_SUPABASE_ANON_KEY) missing.push('NEXT_PUBLIC_SUPABASE_ANON_KEY');
  if (missing.length && process.env.NODE_ENV !== 'production') {
    // eslint-disable-next-line no-console
    console.warn(`[env.client] Missing env vars: ${missing.join(', ')}`);
  }
  return missing;
}
