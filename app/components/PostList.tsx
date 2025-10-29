'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import CommentForm from './CommentForm'
import CommentList from './CommentList'

type Post = {
  id: string
  title: string
  content: string | null
  user_id: string
  created_at: string
  author?: { full_name: string | null; email: string | null }
}

export default function PostList({ refreshToken }: { refreshToken?: number }) {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editContent, setEditContent] = useState('')
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [openCommentFor, setOpenCommentFor] = useState<Record<string, boolean>>({})
  const [commentRefresh, setCommentRefresh] = useState<Record<string, number>>({})

  const fetchPosts = async () => {
    setError(null)
    setLoading(true)
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) {
      setError(error.message)
      setPosts([])
      setLoading(false)
      return
    }

    const postsData: Post[] = data ?? []
    if (postsData.length === 0) {
      setPosts([])
      setLoading(false)
      return
    }

    const userIds = Array.from(new Set(postsData.map((p) => p.user_id)))
    const { data: profiles, error: profileErr } = await supabase
      .from('profiles')
      .select('id, full_name, email')
      .in('id', userIds)

    const idToAuthor = new Map<string, { full_name: string | null; email: string | null }>()
    if (!profileErr && profiles) {
      for (const pr of profiles as any[]) {
        idToAuthor.set(pr.id, { full_name: pr.full_name ?? null, email: pr.email ?? null })
      }
    }

    const withAuthors = postsData.map((p) => ({
      ...p,
      author: idToAuthor.get(p.user_id) ?? { full_name: null, email: null },
    }))

    setPosts(withAuthors)
    setLoading(false)
  }

  useEffect(() => {
    // Get current user id for client-side gating of actions
    supabase.auth.getUser().then(({ data }) => setCurrentUserId(data.user?.id ?? null))

    fetchPosts()
    // Subscribe to changes
    const channel = supabase
      .channel('posts-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, fetchPosts)
      .subscribe()
    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  // Refetch when parent signals a refresh (e.g., after local create)
  useEffect(() => {
    if (refreshToken !== undefined) {
      fetchPosts()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshToken])

  const remove = async (id: string) => {
    // Optimistic remove
    setPosts((prev) => prev.filter((p) => p.id !== id))
    const { error } = await supabase.from('posts').delete().eq('id', id)
    if (error) {
      // Revert on error and show inline error
      await fetchPosts()
      setError(error.message)
    }
  }

  const startEdit = (post: Post) => {
    if (post.user_id !== currentUserId) return
    setEditingId(post.id)
    setEditTitle(post.title)
    setEditContent(post.content ?? '')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditTitle('')
    setEditContent('')
  }

  const saveEdit = async (id: string) => {
    const target = posts.find((p) => p.id === id)
    if (!target || target.user_id !== currentUserId) return
    const updated = { title: editTitle, content: editContent }
    // Optimistic update
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updated } : p)))
    setEditingId(null)
    const { error } = await supabase.from('posts').update(updated).eq('id', id)
    if (error) {
      await fetchPosts()
      setError(error.message)
    }
  }

  if (loading) return <p>Loading…</p>
  if (error) return <p className="text-red-500">{error}</p>
  if (posts.length === 0) return <p className="opacity-70">No posts yet</p>

  return (
    <ul className="w-full space-y-12">
      {posts.map((p) => (
        <li key={p.id} className="">
          {editingId === p.id ? (
            <div className="space-y-2">
              <input
                className="w-full rounded border px-3 py-2 bg-transparent"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />
              <textarea
                className="w-full rounded border px-3 py-2 bg-transparent min-h-24"
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
              />
              <div className="flex gap-3">
                <button onClick={() => saveEdit(p.id)} className="px-3 py-1 rounded bg-black text-white text-sm">Save</button>
                <button onClick={cancelEdit} className="px-3 py-1 rounded border text-sm">Cancel</button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold tracking-tight">{p.title}</h3>
                {p.author && (
                  <p className="text-xs opacity-70">
                    by {p.author.full_name || p.author.email || 'Unknown'}
                  </p>
                )}
                {p.content && <p className="mt-3 text-base opacity-90 leading-7 whitespace-pre-wrap">{p.content}</p>}
              </div>
                {p.user_id === currentUserId && (
                  <div className="flex gap-3 w-44 justify-between">
                    <button onClick={() => startEdit(p)} className="btn btn-outline text-sm">Edit</button>
                    <button onClick={() => remove(p.id)} className="btn btn-danger text-sm">Delete</button>
                  </div>
                )}
              </div>
              <div className="mt-6 space-y-3">
                <CommentList postId={p.id} refreshToken={commentRefresh[p.id]} />
                <div>
                  <button
                    onClick={() => setOpenCommentFor((prev) => ({ ...prev, [p.id]: !prev[p.id] }))}
                    className="link-ghost text-sm"
                  >
                    {openCommentFor[p.id] ? 'Hide comment' : 'Add a comment'}
                  </button>
                </div>
                {currentUserId && openCommentFor[p.id] && (
                  <CommentForm
                    postId={p.id}
                    onCreated={() => setCommentRefresh((prev) => ({ ...prev, [p.id]: (prev[p.id] ?? 0) + 1 }))}
                  />
                )}
              </div>
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}


