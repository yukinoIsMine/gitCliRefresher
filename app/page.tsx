'use client'
import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center gap-6 px-6">
      <div className="glass p-8 text-center space-y-2">
        <h1 className="text-3xl font-semibold">Build. Share. Collaborate.</h1>
        <p className="opacity-80">A clean Next.js + Supabase starter with secure auth, posts, and comments.</p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link className="btn btn-primary" href="/login">Sign in</Link>
          <Link className="btn btn-outline" href="/signup">Create account</Link>
          <Link className="link-ghost" href="/dashboard">Go to dashboard</Link>
        </div>
      </div>
    </main>
  )
}
