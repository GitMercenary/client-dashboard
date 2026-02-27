'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatDate } from '@/lib/utils'
import { Plus, Loader2, CheckCircle, Clock } from 'lucide-react'

interface Client { id: string; full_name?: string; company_name?: string }
interface Log {
  id: string
  topic: string
  status: string
  notes?: string
  created_at: string
  profiles?: { full_name?: string; company_name?: string } | null
}

export default function AdminSupportClient({ clients, logs: initialLogs }: { clients: Client[]; logs: Log[] }) {
  const supabase = createClient()
  const [logs, setLogs] = useState(initialLogs)
  const [form, setForm] = useState({ client_id: '', topic: '', notes: '', status: 'open' })
  const [saving, setSaving] = useState(false)

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await supabase.from('support_log').insert(form)
    setSaving(false)
    setForm(f => ({ ...f, topic: '', notes: '' }))
    window.location.reload()
  }

  async function toggleStatus(id: string, current: string) {
    const newStatus = current === 'open' ? 'resolved' : 'open'
    await supabase.from('support_log').update({ status: newStatus }).eq('id', id)
    setLogs(prev => prev.map(l => l.id === id ? { ...l, status: newStatus } : l))
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <h1 className="text-xl font-bold text-slate-900">Support Log</h1>

      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="font-semibold text-slate-900 mb-4">Log New Interaction</h2>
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
              <label className="block text-sm font-medium text-slate-600 mb-1.5">Status</label>
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="open">Open</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Topic</label>
            <input value={form.topic} onChange={e => setForm(f => ({ ...f, topic: e.target.value }))} required
              placeholder="e.g. Ad campaign query, Invoice question"
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Notes (optional)</label>
            <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              placeholder="Brief summary of the interaction..."
              rows={2}
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <button type="submit" disabled={saving}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Log Interaction
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
        {logs.map(log => (
          <div key={log.id} className="flex items-center gap-4 px-5 py-4">
            <button onClick={() => toggleStatus(log.id, log.status)}
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition ${
                log.status === 'resolved' ? 'bg-green-100 hover:bg-green-200' : 'bg-yellow-100 hover:bg-yellow-200'
              }`}>
              {log.status === 'resolved'
                ? <CheckCircle className="w-4 h-4 text-green-600" />
                : <Clock className="w-4 h-4 text-yellow-600" />
              }
            </button>
            <div className="flex-1">
              <p className="font-medium text-slate-800 text-sm">{log.topic}</p>
              <p className="text-xs text-slate-400">{log.profiles?.company_name || log.profiles?.full_name}</p>
              {log.notes && <p className="text-xs text-slate-500 mt-0.5">{log.notes}</p>}
            </div>
            <p className="text-xs text-slate-400 shrink-0">{formatDate(log.created_at)}</p>
          </div>
        ))}
        {logs.length === 0 && <div className="p-10 text-center text-slate-400 text-sm">No support logs yet.</div>}
      </div>
    </div>
  )
}
