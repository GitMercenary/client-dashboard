'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Loader2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function NewClientPage() {
  const router = useRouter()
  const supabase = createClient()
  const [form, setForm] = useState({ email: '', full_name: '', company_name: '', phone: '', password: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      // Create user via admin API route
      const res = await fetch('/api/admin/create-client', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()

      if (!res.ok) throw new Error(data.error || 'Failed to create client')
      router.push('/admin/clients')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      setSaving(false)
    }
  }

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Link href="/admin/clients" className="text-slate-400 hover:text-slate-600 transition">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-xl font-bold text-slate-900">Add New Client</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <p className="text-sm text-slate-500">Create a login for your client. They&apos;ll use these credentials to access the portal.</p>

        {[
          { key: 'full_name', label: 'Full Name', placeholder: 'Jane Smith', type: 'text' },
          { key: 'company_name', label: 'Company Name', placeholder: 'Acme Corp', type: 'text' },
          { key: 'email', label: 'Email Address', placeholder: 'client@company.com', type: 'email' },
          { key: 'phone', label: 'Phone Number', placeholder: '+91 98765 43210', type: 'text' },
          { key: 'password', label: 'Temporary Password', placeholder: 'Min 8 characters', type: 'password' },
        ].map(field => (
          <div key={field.key}>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">{field.label}</label>
            <input
              type={field.type}
              value={form[field.key as keyof typeof form]}
              onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
              placeholder={field.placeholder}
              required={['email', 'full_name', 'password'].includes(field.key)}
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>
        ))}

        {error && (
          <p className="text-red-500 text-sm bg-red-50 border border-red-200 rounded-xl px-3 py-2">{error}</p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium py-3 rounded-xl transition"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          Create Client Account
        </button>
      </form>
    </div>
  )
}
