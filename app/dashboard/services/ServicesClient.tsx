'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatDate } from '@/lib/utils'
import { CheckCircle, Pause, Clock, Plus, Check, Loader2, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: typeof CheckCircle }> = {
  active:    { label: 'Active',      color: 'bg-green-100 text-green-700 border-green-200',  icon: CheckCircle },
  paused:    { label: 'Paused',      color: 'bg-yellow-100 text-yellow-700 border-yellow-200', icon: Pause      },
  pending:   { label: 'Setting up',  color: 'bg-blue-100 text-blue-700 border-blue-200',     icon: Clock      },
  completed: { label: 'Completed',   color: 'bg-slate-100 text-slate-600 border-slate-200',  icon: CheckCircle },
}

interface ClientService {
  id: string
  status: string
  start_date?: string
  notes?: string
  services?: { name: string; slug: string; description: string } | null
}

interface Service {
  id: string
  name: string
  slug: string
  description: string
}

interface ServiceRequest {
  service_id: string
  status: string
}

interface Props {
  clientServices: ClientService[]
  allServices: Service[]
  existingRequests: ServiceRequest[]
}

function RequestModal({
  service,
  onClose,
  onSubmit,
}: {
  service: Service
  onClose: () => void
  onSubmit: (message: string) => Promise<void>
}) {
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handle() {
    setLoading(true)
    await onSubmit(message)
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 30 }}
        className="bg-white rounded-2xl w-full max-w-md shadow-2xl"
      >
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div>
            <p className="font-bold text-slate-900">Request: {service.name}</p>
            <p className="text-xs text-slate-400">We&apos;ll get back to you within 1 business day.</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 transition">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="bg-slate-50 rounded-xl p-3 text-sm text-slate-600">
            {service.description}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">
              Anything specific you&apos;d like us to know? <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="e.g. We want to focus on Instagram and LinkedIn for B2B leads."
              rows={3}
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>

          <button
            onClick={handle}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium py-3 rounded-xl transition"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Send Request
          </button>

          <p className="text-xs text-center text-slate-400">
            No commitment yet — our team will contact you to discuss pricing and next steps.
          </p>
        </div>
      </motion.div>
    </div>
  )
}

export default function ServicesClient({ clientServices, allServices, existingRequests }: Props) {
  const supabase = createClient()
  const [requesting, setRequesting] = useState<Service | null>(null)
  const [submittedIds, setSubmittedIds] = useState<Set<string>>(
    new Set(existingRequests.map(r => r.service_id))
  )

  const activeSlugSet = new Set(clientServices.map(s => s.services?.slug).filter(Boolean))
  const availableServices = allServices.filter(s => !activeSlugSet.has(s.slug))

  async function submitRequest(message: string) {
    if (!requesting) return
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('service_requests').insert({
      client_id: user.id,
      service_id: requesting.id,
      message: message || null,
      status: 'pending',
    })

    setSubmittedIds(prev => new Set([...prev, requesting.id]))
    setRequesting(null)
  }

  return (
    <>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div>
          <h1 className="text-xl font-bold text-slate-900">My Services</h1>
          <p className="text-sm text-slate-500">Everything your agency is doing for you.</p>
        </div>

        {/* Active Services */}
        {clientServices.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-3">Your Active Plan</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {clientServices.map(s => {
                const cfg  = STATUS_CONFIG[s.status] || STATUS_CONFIG.pending
                const Icon = cfg.icon
                return (
                  <div key={s.id} className="bg-white rounded-2xl border border-slate-200 p-5">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold text-slate-900">{s.services?.name}</h3>
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full border flex items-center gap-1 ${cfg.color}`}>
                        <Icon className="w-3 h-3" /> {cfg.label}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 mb-3">{s.services?.description}</p>
                    {s.start_date && (
                      <p className="text-xs text-slate-400">Started: {formatDate(s.start_date)}</p>
                    )}
                    {s.notes && (
                      <div className="mt-3 bg-slate-50 rounded-lg p-3 text-xs text-slate-600">{s.notes}</div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Available to add */}
        {availableServices.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-1">Add to Your Plan</h2>
            <p className="text-xs text-slate-400 mb-4">
              Request a service — we&apos;ll reach out with pricing and get you started.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {availableServices.map(s => {
                const alreadyRequested = submittedIds.has(s.id)
                return (
                  <div
                    key={s.slug}
                    className="bg-white rounded-2xl border border-dashed border-slate-200 p-5 hover:border-blue-300 hover:shadow-sm transition"
                  >
                    <h3 className="font-semibold text-slate-800 mb-1">{s.name}</h3>
                    <p className="text-sm text-slate-400 mb-5">{s.description}</p>

                    {alreadyRequested ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-600 bg-green-50 border border-green-200 px-3 py-1.5 rounded-lg">
                        <Check className="w-3.5 h-3.5" /> Request sent
                      </span>
                    ) : (
                      <button
                        onClick={() => setRequesting(s)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-white hover:bg-blue-600 border border-blue-200 hover:border-blue-600 px-3 py-1.5 rounded-lg transition"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add to my plan
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {clientServices.length === 0 && availableServices.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
            <p className="text-slate-400 text-sm">No services found. Your account manager will set these up.</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {requesting && (
          <RequestModal
            service={requesting}
            onClose={() => setRequesting(null)}
            onSubmit={submitRequest}
          />
        )}
      </AnimatePresence>
    </>
  )
}
