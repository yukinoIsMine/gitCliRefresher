'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

type Comment = {
  id: string
  post_id: string
  user_id: string
  content: string
  created_at: string
  author?: { full_name: string | null; email: string | null }
}

export default function CommentList({ postId, refreshToken }: { postId: string, refreshToken?: number }) {
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)

  const fetchComments = async () => {
    setError(null)
    setLoading(true)
    const { data, error } = await supabase
      .from('comments')
      .select('*')
      .eq('post_id', postId)
      .order('created_at', { ascending: true })

    if (error) {
      setError(error.message)
      setComments([])
      setLoading(false)
      return
    }

    const list = data ?? []
    const userIds = Array.from(new Set(list.map((c) => c.user_id)))
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, full_name, email')
      .in('id', userIds)

    const idToAuthor = new Map<string, { full_name: string | null; email: string | null }>()
    for (const pr of (profiles as any[]) ?? []) {
      idToAuthor.set(pr.id, { full_name: pr.full_name ?? null, email: pr.email ?? null })
    }

    setComments(list.map((c) => ({ ...c, author: idToAuthor.get(c.user_id) ?? { full_name: null, email: null } })))
    setLoading(false)
  }

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setCurrentUserId(data.user?.id ?? null))
    fetchComments()
    const channel = supabase
      .channel(`comments-${postId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'comments', filter: `post_id=eq.${postId}` }, fetchComments)
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [postId])

  // Allow parent to trigger a refetch after local create
  useEffect(() => {
    if (refreshToken !== undefined) {
      fetchComments()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshToken])

  const remove = async (id: string) => {
    const target = comments.find((c) => c.id === id)
    if (!target || target.user_id !== currentUserId) return
    setComments((prev) => prev.filter((c) => c.id !== id))
    const { error } = await supabase.from('comments').delete().eq('id', id)
    if (error) await fetchComments()
  }

  if (loading) return <p className="text-sm opacity-70">Loading comments…</p>
  if (error) return <p className="text-sm text-red-500">{error}</p>
  if (comments.length === 0) return <p className="text-sm opacity-70">No comments yet</p>

  return (
    <ul className="space-y-3">
      {comments.map((c) => (
        <li key={c.id} className="text-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="whitespace-pre-wrap opacity-90">{c.content}</p>
              <p className="text-xs opacity-70">by {c.author?.full_name || c.author?.email || 'Unknown'}</p>
            </div>
            {c.user_id === currentUserId && (
              <button onClick={() => remove(c.id)} className="btn btn-danger text-xs">Delete</button>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}


