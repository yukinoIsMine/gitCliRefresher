'use client'
import { supabase } from '../lib/supabaseClient'

export default function DashboardNav() {
  const signOut = async () => {
    await supabase.auth.signOut()
    if (typeof window !== 'undefined') window.location.reload()
  }
  return (
    <button onClick={signOut} className="btn btn-ghost text-sm">Sign out</button>
  )
}


