'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ArrowLeft, Plus, Trash2, Loader2, Check } from 'lucide-react'
import Link from 'next/link'

interface Service { id: string; name: string; slug: string }
interface ClientService { id: string; status: string; ga4_property_id?: string; services?: { name: string; slug: string } | null }
interface Props {
  profile: Record<string, string>
  onboarding: Record<string, unknown> | null
  clientServices: ClientService[]
  allServices: Service[]
  clientId: string
}

export default function ClientDetailClient({ profile, onboarding, clientServices: initial, allServices, clientId }: Props) {
  const supabase = createClient()
  const [services, setServices] = useState(initial)
  const [addingService, setAddingService] = useState(false)
  const [newService, setNewService] = useState({ service_id: '', status: 'active', ga4_property_id: '' })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const activeSlugSet = new Set(services.map(s => s.services?.slug).filter(Boolean))
  const availableServices = allServices.filter(s => !activeSlugSet.has(s.slug))

  async function addService() {
    if (!newService.service_id) return
    setSaving(true)
    const { data } = await supabase.from('client_services').insert({
      client_id: clientId,
      service_id: newService.service_id,
      status: newService.status,
      ga4_property_id: newService.ga4_property_id || null,
      start_date: new Date().toISOString().split('T')[0],
    }).select('*, services(name, slug)').single()

    if (data) setServices(prev => [...prev, data])
    setNewService({ service_id: '', status: 'active', ga4_property_id: '' })
    setAddingService(false)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  async function removeService(id: string) {
    await supabase.from('client_services').delete().eq('id', id)
    setServices(prev => prev.filter(s => s.id !== id))
  }

  async function updateGA4(serviceId: string, propertyId: string) {
    await supabase.from('client_services').update({ ga4_property_id: propertyId }).eq('id', serviceId)
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <Link href="/admin/clients" className="text-slate-400 hover:text-slate-600 transition">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900">{profile.company_name || profile.full_name}</h1>
          <p className="text-sm text-slate-400">{profile.full_name}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile info */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-4">Client Info</h2>
          <div className="space-y-2 text-sm">
            {[
              { label: 'Email', value: profile.id },
              { label: 'Phone', value: profile.phone || '—' },
              { label: 'Industry', value: (onboarding?.industry as string) || '—' },
              { label: 'Website', value: (onboarding?.website as string) || '—' },
              { label: 'Budget', value: (onboarding?.monthly_budget_range as string) || '—' },
              { label: 'Goal', value: (onboarding?.primary_goal as string)?.replace('_', ' ') || '—' },
            ].map(row => (
              <div key={row.label} className="flex justify-between py-1.5 border-b border-slate-100 last:border-0">
                <span className="text-slate-500">{row.label}</span>
                <span className="text-slate-800 font-medium text-right max-w-[60%] truncate">{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Services */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">Services</h2>
            {!addingService && availableServices.length > 0 && (
              <button onClick={() => setAddingService(true)}
                className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1 font-medium">
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            )}
          </div>

          {addingService && (
            <div className="mb-4 p-3 bg-slate-50 rounded-xl space-y-2 border border-slate-200">
              <select value={newService.service_id} onChange={e => setNewService(f => ({ ...f, service_id: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Select service...</option>
                {availableServices.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              {newService.service_id && allServices.find(s => s.id === newService.service_id)?.slug === 'analytics' && (
                <input value={newService.ga4_property_id}
                  onChange={e => setNewService(f => ({ ...f, ga4_property_id: e.target.value }))}
                  placeholder="GA4 Property ID (e.g. 123456789)"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              )}
              <div className="flex gap-2">
                <button onClick={addService} disabled={saving}
                  className="flex-1 bg-blue-600 text-white text-xs font-medium py-2 rounded-lg hover:bg-blue-500 transition flex items-center justify-center gap-1">
                  {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : saved ? <Check className="w-3 h-3" /> : null} Add
                </button>
                <button onClick={() => setAddingService(false)}
                  className="flex-1 bg-slate-100 text-slate-600 text-xs font-medium py-2 rounded-lg hover:bg-slate-200 transition">
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {services.map(s => (
              <div key={s.id} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                <div>
                  <p className="text-sm font-medium text-slate-800">{s.services?.name}</p>
                  {s.services?.slug === 'analytics' && (
                    <input
                      defaultValue={s.ga4_property_id || ''}
                      onBlur={e => updateGA4(s.id, e.target.value)}
                      placeholder="GA4 Property ID"
                      className="text-xs text-slate-400 border-0 outline-none bg-transparent w-full mt-0.5"
                    />
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${
                    s.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>{s.status}</span>
                  <button onClick={() => removeService(s.id)} className="text-slate-300 hover:text-red-500 transition">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {services.length === 0 && <p className="text-slate-400 text-sm">No services assigned yet.</p>}
          </div>
        </div>
      </div>

      {/* Onboarding answers */}
      {onboarding && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-4">Onboarding Responses</h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-slate-500 mb-1">Current Marketing</p>
              <p className="text-slate-800">{(onboarding.current_marketing as string[])?.join(', ') || '—'}</p>
            </div>
            <div>
              <p className="text-slate-500 mb-1">Interested Services</p>
              <p className="text-slate-800">{(onboarding.interested_services as string[])?.join(', ') || '—'}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
