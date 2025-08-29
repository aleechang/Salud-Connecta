import { createClient } from '@supabase/supabase-js'
export function supabaseAdmin(){const url=process.env.NEXT_PUBLIC_SUPABASE_URL!;const srk=process.env.SUPABASE_SERVICE_ROLE_KEY!;return createClient(url,srk,{auth:{persistSession:false}})}
export function supabaseWithUser(token:string){const url=process.env.NEXT_PUBLIC_SUPABASE_URL!;const anon=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;return createClient(url,anon,{global:{headers:{Authorization:`Bearer ${token}`}},auth:{persistSession:false}})}
