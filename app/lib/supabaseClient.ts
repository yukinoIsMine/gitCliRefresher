import { createClient } from '@supabase/supabase-js'
import { envClient, validateEnvClient } from './env.client'

validateEnvClient()

export const supabase = createClient(envClient.NEXT_PUBLIC_SUPABASE_URL, envClient.NEXT_PUBLIC_SUPABASE_ANON_KEY)
