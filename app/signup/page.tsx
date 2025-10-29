'use client'
import Link from 'next/link'
import AuthForm from '../components/AuthForm'

export default function SignUpPage() {
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center gap-6 px-6">
      <div className="glass p-8 text-center space-y-2">
        <h1 className="text-2xl font-semibold">Create your account</h1>
        <p className="opacity-80">Start posting in seconds</p>
      </div>
      <AuthForm mode="signup" />
      <p className="text-sm opacity-80">
        Already a member? <Link href="/login" className="link-ghost">Sign in</Link>
      </p>
    </main>
  )
}


