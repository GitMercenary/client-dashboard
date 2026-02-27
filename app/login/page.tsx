'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { motion } from 'framer-motion'
import { Loader2, Lock, Mail, ArrowRight } from 'lucide-react'
import Image from 'next/image'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('onboarding_completed, role')
        .eq('id', user.id)
        .single()

      if (profile?.role === 'admin') {
        router.push('/admin')
      } else if (!profile?.onboarding_completed) {
        router.push('/onboarding')
      } else {
        router.push('/dashboard')
      }
    }
  }

  return (
    <div className="min-h-screen bg-deep-obsidian flex items-center justify-center p-4 bg-pattern-grid">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-ui/80 via-deep-obsidian to-deep-obsidian" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4">
            <Image src="/favicon.svg" alt="Black Arrow Technologies" width={56} height={56} />
          </div>
          <h1 className="text-2xl font-unbounded font-bold text-cloud-dancer">Client Portal</h1>
          <p className="text-warm-sand mt-1 text-sm font-hanken">Black Arrow Technologies</p>
        </div>

        {/* Card */}
        <div className="bg-slate-ui/80 backdrop-blur-xl border border-warm-sand/20 rounded-2xl p-8">
          <h2 className="text-xl font-unbounded font-semibold text-cloud-dancer mb-6">Welcome back</h2>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-cloud-dancer/70 mb-1.5">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-sand/60" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-cloud-dancer placeholder-cloud-dancer/30 focus:outline-none focus:ring-2 focus:ring-warm-sand/50 focus:border-warm-sand/50 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-cloud-dancer/70 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-sand/60" />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-cloud-dancer placeholder-cloud-dancer/30 focus:outline-none focus:ring-2 focus:ring-warm-sand/50 focus:border-warm-sand/50 transition"
                />
              </div>
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2"
              >
                {error}
              </motion.p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-warm-sand hover:bg-[#D4AF87] disabled:opacity-50 text-deep-obsidian font-semibold rounded-xl py-3 flex items-center justify-center gap-2 transition-colors mt-2"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>Sign in <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <p className="text-center text-cloud-dancer/40 text-xs mt-6">
            Access is by invite only.{' '}
            <a
              href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-warm-sand hover:text-[#D4AF87] transition"
            >
              Contact us
            </a>{' '}
            to get started.
          </p>
        </div>
      </motion.div>
    </div>
  )
}
