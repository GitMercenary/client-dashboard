'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Loader2, ArrowLeft, Upload } from 'lucide-react'
import Link from 'next/link'

interface Client { id: string; full_name?: string; company_name?: string }

export default function NewContentClient({ clients }: { clients: Client[] }) {
  const router = useRouter()
  const supabase = createClient()
  const [form, setForm] = useState({
    client_id: '',
    title: '',
    type: 'social_post',
    preview_text: '',
    preview_url: '',
    due_date: '',
  })
  const [file, setFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    let file_url = ''
    if (file) {
      const { data } = await supabase.storage
        .from('content-approvals')
        .upload(`${form.client_id}/${Date.now()}-${file.name}`, file)
      if (data?.path) {
        const { data: urlData } = supabase.storage.from('content-approvals').getPublicUrl(data.path)
        file_url = urlData.publicUrl
      }
    }

    await supabase.from('content_approvals').insert({
      ...form,
      file_url: file_url || null,
      due_date: form.due_date || null,
      status: 'pending',
    })

    router.push('/admin/content')
  }

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Link href="/admin/content" className="text-slate-400 hover:text-slate-600 transition">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-xl font-bold text-slate-900">Upload Content for Approval</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1.5">Client</label>
          <select
            value={form.client_id}
            onChange={e => setForm(f => ({ ...f, client_id: e.target.value }))}
            required
            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select client...</option>
            {clients.map(c => (
              <option key={c.id} value={c.id}>{c.company_name || c.full_name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1.5">Title</label>
          <input
            value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            placeholder="e.g. Instagram post — Product launch"
            required
            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Content Type</label>
            <select
              value={form.type}
              onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="social_post">Social Post</option>
              <option value="ad_copy">Ad Copy</option>
              <option value="blog">Blog Article</option>
              <option value="email">Email Campaign</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">Due Date</label>
            <input
              type="date"
              value={form.due_date}
              onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))}
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1.5">Preview Text / Copy</label>
          <textarea
            value={form.preview_text}
            onChange={e => setForm(f => ({ ...f, preview_text: e.target.value }))}
            placeholder="Paste the content copy here for the client to review..."
            rows={4}
            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1.5">Image / File URL (optional)</label>
          <input
            value={form.preview_url}
            onChange={e => setForm(f => ({ ...f, preview_url: e.target.value }))}
            placeholder="https://drive.google.com/... or direct image URL"
            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1.5">Upload File (optional)</label>
          <label className="flex items-center gap-3 border-2 border-dashed border-slate-200 rounded-xl p-4 cursor-pointer hover:border-blue-300 transition">
            <Upload className="w-5 h-5 text-slate-400" />
            <div>
              <p className="text-sm text-slate-600">{file ? file.name : 'Click to upload a file'}</p>
              <p className="text-xs text-slate-400">Images, PDFs, or documents</p>
            </div>
            <input type="file" className="hidden" onChange={e => setFile(e.target.files?.[0] || null)} />
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium py-3 rounded-xl transition"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          Upload for Client Approval
        </button>
      </form>
    </div>
  )
}
