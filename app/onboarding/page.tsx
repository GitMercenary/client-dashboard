'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Building2, Globe, TrendingUp, Wallet, Sparkles,
  ChevronRight, ChevronLeft, Check, Loader2
} from 'lucide-react'

const STEPS = [
  { id: 1, title: 'Business Basics', icon: Building2 },
  { id: 2, title: 'Current Marketing', icon: TrendingUp },
  { id: 3, title: 'Your Goals', icon: Globe },
  { id: 4, title: 'Budget Range', icon: Wallet },
  { id: 5, title: 'Recommendations', icon: Sparkles },
]

const MARKETING_OPTIONS = [
  'SEO / Blogging', 'Google Ads', 'Meta Ads', 'Social Media',
  'Email Marketing', 'Word of mouth', 'None yet',
]

const GOAL_OPTIONS = [
  { value: 'brand_awareness', label: 'Build brand awareness', emoji: '📣' },
  { value: 'leads', label: 'Generate more leads', emoji: '🎯' },
  { value: 'sales', label: 'Increase online sales', emoji: '💰' },
  { value: 'all', label: 'All of the above', emoji: '🚀' },
]

const BUDGET_OPTIONS = [
  '₹10,000 – ₹25,000/month',
  '₹25,000 – ₹50,000/month',
  '₹50,000 – ₹1,00,000/month',
  '₹1,00,000+/month',
]

const UPSELL_SERVICES: Record<string, { service: string; reason: string; slug: string }[]> = {
  brand_awareness: [
    { service: 'Social Media Management', reason: 'Consistent social presence builds brand recognition fast.', slug: 'social-media' },
    { service: 'Content Marketing', reason: 'Quality content positions you as an expert in your industry.', slug: 'content-marketing' },
  ],
  leads: [
    { service: 'Paid Ads', reason: 'Google & Meta ads are the fastest way to drive qualified leads.', slug: 'paid-ads' },
    { service: 'SEO', reason: 'Organic search brings in leads consistently over time.', slug: 'seo' },
  ],
  sales: [
    { service: 'Paid Ads', reason: 'Targeted ads bring high-intent buyers directly to you.', slug: 'paid-ads' },
    { service: 'Email Marketing', reason: 'Email converts 3x better than social for direct sales.', slug: 'email-marketing' },
  ],
  all: [
    { service: 'SEO', reason: 'Long-term organic growth is the foundation of every strategy.', slug: 'seo' },
    { service: 'Paid Ads', reason: 'Paid ads deliver immediate results while SEO builds momentum.', slug: 'paid-ads' },
    { service: 'Social Media Management', reason: 'Social keeps your brand visible and engaging daily.', slug: 'social-media' },
  ],
}

export default function OnboardingPage() {
  const router = useRouter()
  const supabase = createClient()
  const [step, setStep] = useState(1)
  const [saving, setSaving] = useState(false)
  const [interested, setInterested] = useState<string[]>([])

  const [form, setForm] = useState({
    company_name: '',
    website: '',
    industry: '',
    monthly_revenue_range: '',
    current_marketing: [] as string[],
    primary_goal: '',
    monthly_budget_range: '',
  })

  const suggestions = UPSELL_SERVICES[form.primary_goal] || UPSELL_SERVICES.all

  function toggleMarketing(val: string) {
    setForm(f => ({
      ...f,
      current_marketing: f.current_marketing.includes(val)
        ? f.current_marketing.filter(v => v !== val)
        : [...f.current_marketing, val],
    }))
  }

  function toggleInterest(slug: string) {
    setInterested(prev => prev.includes(slug) ? prev.filter(s => s !== slug) : [...prev, slug])
  }

  async function handleFinish() {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Update profile
    await supabase.from('profiles').update({
      company_name: form.company_name,
      onboarding_completed: true,
    }).eq('id', user.id)

    // Save onboarding data
    await supabase.from('onboarding').upsert({
      client_id: user.id,
      website: form.website,
      industry: form.industry,
      monthly_revenue_range: form.monthly_revenue_range,
      current_marketing: form.current_marketing,
      primary_goal: form.primary_goal,
      monthly_budget_range: form.monthly_budget_range,
      interested_services: interested,
    })

    // Create recommendations
    const recs = suggestions.map(s => ({
      client_id: user.id,
      service_id: null, // Will be linked by admin
      reason: s.reason,
    }))

    router.push('/dashboard')
  }

  const canProceed = () => {
    if (step === 1) return form.company_name && form.industry
    if (step === 2) return form.current_marketing.length > 0
    if (step === 3) return form.primary_goal
    if (step === 4) return form.monthly_budget_range
    return true
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-3">
            {STEPS.map(s => {
              const Icon = s.icon
              return (
                <div key={s.id} className="flex flex-col items-center gap-1">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                    step > s.id ? 'bg-blue-600' : step === s.id ? 'bg-blue-600 ring-4 ring-blue-600/30' : 'bg-white/10'
                  }`}>
                    {step > s.id
                      ? <Check className="w-4 h-4 text-white" />
                      : <Icon className={`w-4 h-4 ${step === s.id ? 'text-white' : 'text-slate-400'}`} />
                    }
                  </div>
                  <span className={`text-xs hidden sm:block ${step === s.id ? 'text-white' : 'text-slate-500'}`}>
                    {s.title}
                  </span>
                </div>
              )
            })}
          </div>
          <div className="w-full bg-white/10 rounded-full h-1.5">
            <motion.div
              className="bg-blue-600 h-1.5 rounded-full"
              animate={{ width: `${((step - 1) / (STEPS.length - 1)) * 100}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
        </div>

        {/* Card */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Step 1 — Business Basics */}
              {step === 1 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-2xl font-bold text-white">Tell us about your business</h2>
                    <p className="text-slate-400 mt-1">This helps us personalise your experience.</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Company Name *</label>
                    <input
                      value={form.company_name}
                      onChange={e => setForm(f => ({ ...f, company_name: e.target.value }))}
                      placeholder="Acme Corp"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Website</label>
                    <input
                      value={form.website}
                      onChange={e => setForm(f => ({ ...f, website: e.target.value }))}
                      placeholder="https://yoursite.com"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Industry *</label>
                    <select
                      value={form.industry}
                      onChange={e => setForm(f => ({ ...f, industry: e.target.value }))}
                      className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    >
                      <option value="">Select your industry</option>
                      {['E-Commerce', 'Healthcare', 'Education', 'Real Estate', 'Hospitality', 'Finance', 'Technology', 'Retail', 'Food & Beverage', 'Other'].map(i => (
                        <option key={i} value={i}>{i}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Monthly Revenue Range</label>
                    <select
                      value={form.monthly_revenue_range}
                      onChange={e => setForm(f => ({ ...f, monthly_revenue_range: e.target.value }))}
                      className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    >
                      <option value="">Prefer not to say</option>
                      {['Under ₹1L', '₹1L – ₹5L', '₹5L – ₹20L', '₹20L – ₹50L', '₹50L+'].map(r => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Step 2 — Current Marketing */}
              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-2xl font-bold text-white">What marketing are you doing today?</h2>
                    <p className="text-slate-400 mt-1">Select everything that applies.</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {MARKETING_OPTIONS.map(opt => {
                      const selected = form.current_marketing.includes(opt)
                      return (
                        <button
                          key={opt}
                          onClick={() => toggleMarketing(opt)}
                          className={`p-3 rounded-xl border text-left text-sm font-medium transition-all ${
                            selected
                              ? 'bg-blue-600/20 border-blue-500 text-white'
                              : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          {selected && <Check className="w-3 h-3 inline mr-1.5 text-blue-400" />}
                          {opt}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Step 3 — Goals */}
              {step === 3 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-2xl font-bold text-white">What matters most to you?</h2>
                    <p className="text-slate-400 mt-1">Pick your primary business goal.</p>
                  </div>
                  <div className="space-y-3">
                    {GOAL_OPTIONS.map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => setForm(f => ({ ...f, primary_goal: opt.value }))}
                        className={`w-full p-4 rounded-xl border text-left flex items-center gap-3 transition-all ${
                          form.primary_goal === opt.value
                            ? 'bg-blue-600/20 border-blue-500'
                            : 'bg-white/5 border-white/10 hover:bg-white/10'
                        }`}
                      >
                        <span className="text-2xl">{opt.emoji}</span>
                        <span className={`font-medium ${form.primary_goal === opt.value ? 'text-white' : 'text-slate-300'}`}>
                          {opt.label}
                        </span>
                        {form.primary_goal === opt.value && (
                          <Check className="w-4 h-4 text-blue-400 ml-auto" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 4 — Budget */}
              {step === 4 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-2xl font-bold text-white">What&apos;s your monthly marketing budget?</h2>
                    <p className="text-slate-400 mt-1">This helps us recommend the right plan for you.</p>
                  </div>
                  <div className="space-y-3">
                    {BUDGET_OPTIONS.map(opt => (
                      <button
                        key={opt}
                        onClick={() => setForm(f => ({ ...f, monthly_budget_range: opt }))}
                        className={`w-full p-4 rounded-xl border text-left flex items-center justify-between transition-all ${
                          form.monthly_budget_range === opt
                            ? 'bg-blue-600/20 border-blue-500 text-white'
                            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <span className="font-medium">{opt}</span>
                        {form.monthly_budget_range === opt && <Check className="w-4 h-4 text-blue-400" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 5 — Recommendations (Upsell) */}
              {step === 5 && (
                <div className="space-y-5">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Sparkles className="w-5 h-5 text-yellow-400" />
                      <h2 className="text-2xl font-bold text-white">Personalised for you</h2>
                    </div>
                    <p className="text-slate-400">
                      Based on your goal — <span className="text-white font-medium">
                        {GOAL_OPTIONS.find(g => g.value === form.primary_goal)?.label || 'growth'}
                      </span> — here&apos;s what we suggest:
                    </p>
                  </div>
                  <div className="space-y-3">
                    {suggestions.map(s => {
                      const isInterested = interested.includes(s.slug)
                      return (
                        <div key={s.slug} className="bg-white/5 border border-white/10 rounded-xl p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-semibold text-white">{s.service}</p>
                              <p className="text-sm text-slate-400 mt-0.5">{s.reason}</p>
                            </div>
                            <button
                              onClick={() => toggleInterest(s.slug)}
                              className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                                isInterested
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-white/10 text-slate-300 hover:bg-white/20'
                              }`}
                            >
                              {isInterested ? '✓ Added' : "I'm interested"}
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                  <p className="text-xs text-slate-500">
                    No commitment — our team will reach out to discuss what fits your budget.
                  </p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-white/10">
            <button
              onClick={() => setStep(s => s - 1)}
              disabled={step === 1}
              className="flex items-center gap-2 text-slate-400 hover:text-white disabled:opacity-0 transition"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>

            {step < 5 ? (
              <button
                onClick={() => setStep(s => s + 1)}
                disabled={!canProceed()}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white font-medium px-6 py-2.5 rounded-xl transition"
              >
                Continue <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleFinish}
                disabled={saving}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white font-medium px-6 py-2.5 rounded-xl transition"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                Go to Dashboard <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
