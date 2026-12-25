export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** False until the owner connects a Supabase project (see README). */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);
