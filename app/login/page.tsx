'use client'
import Link from 'next/link'
import AuthForm from '../components/AuthForm'

export default function LoginPage() {
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center gap-6 px-6">
      <div className="glass p-8 text-center space-y-2">
        <h1 className="text-2xl font-semibold">Welcome back</h1>
        <p className="opacity-80">Sign in to continue</p>
      </div>
      <AuthForm mode="login" />
      <p className="text-sm opacity-80">
        New here? <Link href="/signup" className="link-ghost">Create an account</Link>
      </p>
    </main>
  )
}


