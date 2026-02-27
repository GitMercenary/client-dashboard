'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Sparkles, X, MessageCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface Recommendation {
  id: string
  reason: string
  dismissed: boolean
  services?: { name: string; slug: string; description: string } | null
}

const SERVICE_BENEFITS: Record<string, string[]> = {
  seo: ['Rank higher on Google', 'Drive consistent organic traffic', 'Build long-term authority'],
  'paid-ads': ['Immediate results from day 1', 'Precise audience targeting', 'Fully trackable ROI'],
  'social-media': ['Daily brand presence', 'Engage your audience', 'Build trust and community'],
  'content-marketing': ['Educate and attract buyers', 'Improve SEO naturally', 'Position as an expert'],
  'email-marketing': ['Highest ROI of any channel', 'Direct access to customers', 'Automated lead nurturing'],
  'web-dev': ['Convert more visitors', 'Fast, mobile-first design', 'Built to grow with you'],
  analytics: ['Understand what works', 'Plain-English monthly reports', 'Make smarter decisions'],
}

export default function RecommendationsClient({ recommendations: initial }: { recommendations: Recommendation[] }) {
  const [recs, setRecs] = useState(initial)
  const supabase = createClient()

  async function dismiss(id: string) {
    await supabase.from('recommendations').update({ dismissed: true }).eq('id', id)
    setRecs(prev => prev.filter(r => r.id !== id))
  }

  if (recs.length === 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-slate-900">Recommendations</h1>
          <p className="text-sm text-slate-500">Personalised suggestions based on your goals.</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Sparkles className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">You&apos;re all caught up — no new recommendations right now.</p>
          <p className="text-sm text-slate-400 mt-1">Your account manager may add personalised suggestions over time.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Recommendations</h1>
        <p className="text-sm text-slate-500">Personalised suggestions based on your goals and budget.</p>
      </div>

      <AnimatePresence>
        {recs.map(rec => {
          const slug = rec.services?.slug || ''
          const benefits = SERVICE_BENEFITS[slug] || []
          return (
            <motion.div
              key={rec.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white rounded-2xl border border-slate-200 p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Sparkles className="w-4 h-4 text-yellow-500" />
                    <span className="text-xs font-semibold text-yellow-600 uppercase tracking-wide">Suggested for you</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">{rec.services?.name}</h2>
                  <p className="text-slate-500 text-sm mt-1">{rec.reason}</p>

                  {benefits.length > 0 && (
                    <ul className="mt-4 space-y-1.5">
                      {benefits.map(b => (
                        <li key={b} className="flex items-center gap-2 text-sm text-slate-600">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="flex items-center gap-3 mt-5">
                    <a
                      href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}?text=Hi! I'd like to know more about ${rec.services?.name}.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-4 py-2 rounded-xl transition"
                    >
                      <MessageCircle className="w-4 h-4" /> Let&apos;s talk about this
                    </a>
                    <button
                      onClick={() => dismiss(rec.id)}
                      className="text-sm text-slate-400 hover:text-slate-600 transition"
                    >
                      Not right now
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => dismiss(rec.id)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 transition text-slate-400"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
