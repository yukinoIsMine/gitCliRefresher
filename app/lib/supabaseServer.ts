import 'server-only'
import { createClient } from '@supabase/supabase-js'
import { envServer, validateEnvServer } from './env.server'

validateEnvServer()

export const supabaseServer = createClient(envServer.NEXT_PUBLIC_SUPABASE_URL, envServer.SUPABASE_SERVICE_ROLE_KEY)
