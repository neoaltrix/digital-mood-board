import { createClient } from "@supabase/supabase-js";
const supbaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
export const supabase  = createClient(supbaseUrl, supabaseAnonKey)