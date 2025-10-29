'use client'
import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'

type Post = {
  id?: string
  title: string
  content: string
}

export default function PostForm({ onCreated }: { onCreated?: () => void }) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const { error: insertError } = await supabase.from('posts').insert({ title, content })
      if (insertError) throw insertError
      setTitle('')
      setContent('')
      onCreated?.()
    } catch (err: any) {
      setError(err?.message ?? 'Failed to create')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="w-full max-w-xl space-y-3 glass p-6">
      <div className="space-y-1">
        <label className="block text-sm">Title</label>
        <input
          className="input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>
      <div className="space-y-1">
        <label className="block text-sm">Content</label>
        <textarea
          className="textarea min-h-24"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
      <button type="submit" disabled={loading} className="btn btn-primary">
        {loading ? 'Saving…' : 'Create post'}
      </button>
    </form>
  )
}


