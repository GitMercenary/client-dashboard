'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Loader2, Trash2 } from 'lucide-react'

interface Client { id: string; full_name?: string; company_name?: string }
interface Service { id: string; name: string; slug: string }
interface Recommendation {
  id: string
  reason: string
  profiles?: { full_name?: string; company_name?: string } | null
  services?: { name: string } | null
}

interface Props { clients: Client[]; services: Service[]; existing: Recommendation[] }

export default function NewRecommendationClient({ clients, services, existing: initialExisting }: Props) {
  const supabase = createClient()
  const [existing, setExisting] = useState(initialExisting)
  const [form, setForm] = useState({ client_id: '', service_id: '', reason: '' })
  const [saving, setSaving] = useState(false)

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await supabase.from('recommendations').insert({ ...form, dismissed: false })
    setSaving(false)
    setForm(f => ({ ...f, reason: '' }))
    window.location.reload()
  }

  async function handleDismiss(id: string) {
    await supabase.from('recommendations').update({ dismissed: true }).eq('id', id)
    setExisting(prev => prev.filter(r => r.id !== id))
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <h1 className="text-xl font-bold text-slate-900">Recommendations</h1>

      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="font-semibold text-slate-900 mb-4">Add Recommendation</h2>
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">Client</label>
              <select value={form.client_id} onChange={e => setForm(f => ({ ...f, client_id: e.target.value }))} required
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Select client...</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.company_name || c.full_name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">Service</label>
              <select value={form.service_id} onChange={e => setForm(f => ({ ...f, service_id: e.target.value }))} required
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Select service...</option>
                {services.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Why this recommendation?</label>
            <textarea value={form.reason} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))} required
              placeholder="e.g. Based on your goal of generating leads, Email Marketing can help nurture prospects automatically."
              rows={2}
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button type="submit" disabled={saving}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Add Recommendation
          </button>
        </form>
      </div>

      <div>
        <h2 className="font-semibold text-slate-900 mb-3">Active Recommendations</h2>
        <div className="space-y-2">
          {existing.map(r => (
            <div key={r.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
              <div className="flex-1">
                <p className="font-medium text-slate-800 text-sm">{r.services?.name}</p>
                <p className="text-xs text-slate-400">{r.profiles?.company_name || r.profiles?.full_name} · {r.reason}</p>
              </div>
              <button onClick={() => handleDismiss(r.id)} className="text-slate-400 hover:text-red-500 transition">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {existing.length === 0 && <p className="text-slate-400 text-sm">No active recommendations.</p>}
        </div>
      </div>
    </div>
  )
}
