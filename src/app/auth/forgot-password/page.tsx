'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [token, setToken] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return
    setError('')
    setLoading(true)

    try {
      const supabase = createClient()
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/callback?type=recovery`,
      })
      if (error) throw error
      setToken('')
      setSent(true)
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to send a code. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return
    setError('')
    setLoading(true)
    try {
      const { data, error } = await createClient().auth.verifyOtp({
        email: email.trim(),
        token: token.trim(),
        type: 'recovery',
      })
      if (error) throw error
      if (!data.session) throw new Error('Unable to verify the code. Please request a new one.')
      router.push('/auth/reset-password')
      router.refresh()
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to verify the code. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="text-3xl font-black text-orange-500">ALFV</Link>
          <h1 className="text-2xl font-bold mt-4 mb-1">Reset password</h1>
          <p className="text-muted-foreground text-sm">
            {sent ? 'If an account exists for this email, a reset code has been sent. Enter it below.' : "Enter your email and we'll send you a reset code."}
          </p>
        </div>

        {!sent ? (
          <div className="bg-card border border-border rounded-2xl p-6">
            <form onSubmit={handleSubmit} className="space-y-3">
              <Input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                aria-label="Email"
                disabled={loading}
              />
              {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
              <Button
                type="submit"
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold"
                disabled={loading}
              >
                {loading ? 'Sending…' : 'Send Reset Code'}
              </Button>
            </form>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-2xl p-6">
            <form onSubmit={handleVerify} className="space-y-3">
              <Input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                aria-label="Reset code"
                placeholder="Reset code"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                pattern="[0-9]+"
                required
                disabled={loading}
                autoFocus
              />
              {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
              <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold" disabled={loading}>
                {loading ? 'Verifying…' : 'Verify Code'}
              </Button>
              <Button type="button" variant="outline" className="w-full" disabled={loading} onClick={() => {
                setSent(false)
                setToken('')
                setError('')
              }}>
                Request a new code
              </Button>
            </form>
          </div>
        )}

        <p className="text-center text-sm text-muted-foreground mt-4">
          <Link href="/auth/login" className="text-orange-500 hover:underline font-medium">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  )
}
