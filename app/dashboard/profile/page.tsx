'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '../../lib/supabaseClient'

export default function ProfilePage() {
  const [loading, setLoading] = useState(true)
  const [isAuthed, setIsAuthed] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)
  const [fullName, setFullName] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const run = async () => {
      const { data } = await supabase.auth.getUser()
      const uid = data.user?.id ?? null
      setIsAuthed(!!uid)
      setUserId(uid)
      if (uid) {
        const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', uid).single()
        setFullName(profile?.full_name ?? '')
      }
      setLoading(false)
    }
    run()
    const { data: authSub } = supabase.auth.onAuthStateChange(() => { run() })
    return () => authSub.subscription.unsubscribe()
  }, [])

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId) return
    setError(null)
    setSaved(false)
    setSaving(true)
    // optimistic
    const { error } = await supabase.from('profiles').update({ full_name: fullName }).eq('id', userId)
    if (error) setError(error.message)
    else setSaved(true)
    setSaving(false)
  }

  if (loading) return <div>Loading…</div>
  if (!isAuthed) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p>You must be signed in to edit your profile.</p>
        <div className="flex gap-3">
          <Link className="px-4 py-2 rounded bg-black text-white" href="/login">Sign in</Link>
          <Link className="px-4 py-2 rounded border" href="/signup">Create account</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold">Your profile</h1>
      <form onSubmit={save} className="space-y-4 glass p-6">
        <div className="space-y-1">
          <label className="block text-sm">Full name</label>
          <input
            className="input"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        {saved && <p className="text-sm text-green-600">Saved</p>}
        <button type="submit" disabled={saving} className="btn btn-primary">
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </div>
  )
}


