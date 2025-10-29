'use client'
import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function CommentForm({ postId, onCreated }: { postId: string, onCreated?: () => void }) {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const { error } = await supabase.from('comments').insert({ post_id: postId, content })
      if (error) throw error
      setContent('')
      onCreated?.()
    } catch (err: any) {
      setError(err?.message ?? 'Failed to comment')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="w-full space-y-2 glass p-4">
      <textarea
        className="textarea min-h-20"
        placeholder="Write a comment…"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        required
      />
      {error && <p className="text-sm text-red-500">{error}</p>}
      <div>
        <button type="submit" disabled={loading} className="btn btn-primary text-sm">
          {loading ? 'Posting…' : 'Post comment'}
        </button>
      </div>
    </form>
  )
}


