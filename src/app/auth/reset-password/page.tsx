'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import Link from 'next/link'

export default function ResetPasswordPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let active = true
    async function checkSession() {
      try {
        const { data: { user }, error } = await createClient().auth.getUser()
        if (!active) return
        if (error || !user) {
          setError('Verify your reset code before setting a new password.')
          return
        }
        setReady(true)
      } catch {
        if (active) setError('Unable to check your session. Please reload and try again.')
      }
    }
    void checkSession()
    return () => { active = false }
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!ready || loading) return
    setError('')

    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)
    try {
      const { error } = await createClient().auth.updateUser({ password })
      if (error) throw error
      router.push('/')
      router.refresh()
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to update your password. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="text-3xl font-black text-orange-500">ALFV</Link>
          <h1 className="text-2xl font-bold mt-4 mb-1">Set new password</h1>
          <p className="text-muted-foreground text-sm">Enter your new password below</p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6">
          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              type="password"
              placeholder="New password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
              aria-label="New password"
              minLength={6}
              disabled={!ready || loading}
            />
            <Input
              type="password"
              placeholder="Confirm new password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              autoComplete="new-password"
              aria-label="Confirm new password"
              minLength={6}
              disabled={!ready || loading}
            />
            {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
            <Button
              type="submit"
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold"
              disabled={!ready || loading}
            >
              {loading ? 'Updating…' : 'Update Password'}
            </Button>
          </form>
        </div>
        <p className="text-center text-sm mt-4">
          <Link href="/auth/forgot-password" className="text-orange-500 hover:underline">Request a new reset code</Link>
        </p>
      </div>
    </div>
  )
}
