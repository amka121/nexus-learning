import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isSupabaseConfigured =
  Boolean(supabaseUrl && supabaseAnonKey) &&
  Boolean(supabaseUrl && /^https:\/\/[^.]+\.supabase\.co$/i.test(supabaseUrl)) &&
  Boolean(supabaseAnonKey && !/your[_ -]|placeholder/i.test(supabaseAnonKey))

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

