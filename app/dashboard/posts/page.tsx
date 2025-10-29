'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '../../lib/supabaseClient'
import PostList from '../../components/PostList'

export default function PostsPage() {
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
        <p>You must be signed in to view posts.</p>
        <div className="flex gap-3">
          <Link className="px-4 py-2 rounded bg-black text-white" href="/login">Sign in</Link>
          <Link className="px-4 py-2 rounded border" href="/signup">Create account</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="w-full max-w-3xl flex items-center justify-end">
        <Link href="/dashboard/posts/new" className="btn btn-primary text-sm w-44">New Post</Link>
      </div>
      <PostList />
    </div>
  )
}


