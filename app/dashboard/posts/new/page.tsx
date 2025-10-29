'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '../../../lib/supabaseClient'
import PostForm from '../../../components/PostForm'

export default function NewPostPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [isAuthed, setIsAuthed] = useState(false)

  useEffect(() => {
    const run = async () => {
      const { data } = await supabase.auth.getUser()
      setIsAuthed(!!data.user)
      setLoading(false)
    }
    run()
    const { data: authSub } = supabase.auth.onAuthStateChange(() => { run() })
    return () => authSub.subscription.unsubscribe()
  }, [])

  if (loading) return <div>Loading…</div>
  if (!isAuthed) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p>You must be signed in to create a post.</p>
        <div className="flex gap-3">
          <Link className="px-4 py-2 rounded bg-black text-white" href="/login">Sign in</Link>
          <Link className="px-4 py-2 rounded border" href="/signup">Create account</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Create a post</h1>
        <Link href="/dashboard/posts" className="link-ghost text-sm">Back to posts</Link>
      </div>
      <PostForm onCreated={() => router.push('/dashboard/posts')} />
    </div>
  )
}


