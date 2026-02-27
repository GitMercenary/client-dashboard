'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatDate } from '@/lib/utils'
import { CheckCircle, XCircle, Clock, Eye, FileText, Image, Mail, Film, Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

type ContentType = 'social_post' | 'ad_copy' | 'blog' | 'email' | 'other'
type Status = 'pending' | 'approved' | 'changes_requested'

interface Approval {
  id: string
  title: string
  type: ContentType
  preview_text?: string
  preview_url?: string
  file_url?: string
  status: Status
  client_notes?: string
  due_date?: string
  created_at: string
}

const TYPE_ICON: Record<ContentType, typeof FileText> = {
  social_post: Image,
  ad_copy: Film,
  blog: FileText,
  email: Mail,
  other: FileText,
}

const TYPE_LABEL: Record<ContentType, string> = {
  social_post: 'Social Post',
  ad_copy: 'Ad Copy',
  blog: 'Blog Article',
  email: 'Email Campaign',
  other: 'Content',
}

const STATUS_CONFIG: Record<Status, { label: string; color: string; icon: typeof CheckCircle }> = {
  pending: { label: 'Awaiting review', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
  approved: { label: 'Approved', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  changes_requested: { label: 'Changes requested', color: 'bg-red-100 text-red-700', icon: XCircle },
}

export default function ApprovalsClient({ approvals: initial }: { approvals: Approval[] }) {
  const [approvals, setApprovals] = useState(initial)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState<string | null>(null)
  const supabase = createClient()

  const pending = approvals.filter(a => a.status === 'pending')
  const reviewed = approvals.filter(a => a.status !== 'pending')
  const selected = approvals.find(a => a.id === selectedId)

  async function updateStatus(id: string, status: Status, clientNotes?: string) {
    setSaving(id)
    await supabase
      .from('content_approvals')
      .update({ status, client_notes: clientNotes || null, updated_at: new Date().toISOString() })
      .eq('id', id)

    setApprovals(prev => prev.map(a => a.id === id ? { ...a, status, client_notes: clientNotes } : a))
    setSelectedId(null)
    setNotes('')
    setSaving(null)
  }

  const ApprovalCard = ({ a }: { a: Approval }) => {
    const Icon = TYPE_ICON[a.type] || FileText
    const cfg = STATUS_CONFIG[a.status]
    const StatusIcon = cfg.icon
    return (
      <motion.div
        layout
        className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-blue-200 transition cursor-pointer"
        onClick={() => setSelectedId(selectedId === a.id ? null : a.id)}
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center shrink-0">
            <Icon className="w-4 h-4 text-slate-500" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-900 text-sm">{a.title}</p>
                <p className="text-xs text-slate-400">{TYPE_LABEL[a.type]} · {formatDate(a.created_at)}</p>
              </div>
              <span className={`text-xs font-medium px-2 py-1 rounded-full flex items-center gap-1 shrink-0 ${cfg.color}`}>
                <StatusIcon className="w-3 h-3" /> {cfg.label}
              </span>
            </div>

            {a.preview_text && (
              <p className="text-sm text-slate-500 mt-2 line-clamp-2">{a.preview_text}</p>
            )}

            {/* Expanded view */}
            <AnimatePresence>
              {selectedId === a.id && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
                    {a.preview_text && (
                      <div className="bg-slate-50 rounded-xl p-3 text-sm text-slate-700 whitespace-pre-wrap">
                        {a.preview_text}
                      </div>
                    )}
                    {a.preview_url && (
                      <img src={a.preview_url} alt={a.title} className="rounded-xl max-h-60 object-cover w-full" />
                    )}
                    {a.file_url && (
                      <a href={a.file_url} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700">
                        <Eye className="w-4 h-4" /> View full file
                      </a>
                    )}
                    {a.due_date && (
                      <p className="text-xs text-orange-600">Due: {formatDate(a.due_date)}</p>
                    )}

                    {a.status === 'pending' && (
                      <div className="space-y-2" onClick={e => e.stopPropagation()}>
                        <textarea
                          value={notes}
                          onChange={e => setNotes(e.target.value)}
                          placeholder="Add a note (optional — only needed if requesting changes)"
                          rows={2}
                          className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-700 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => updateStatus(a.id, 'approved')}
                            disabled={saving === a.id}
                            className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 text-white text-sm font-medium py-2.5 rounded-xl transition disabled:opacity-50"
                          >
                            {saving === a.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                            Approve
                          </button>
                          <button
                            onClick={() => updateStatus(a.id, 'changes_requested', notes)}
                            disabled={saving === a.id}
                            className="flex-1 flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium py-2.5 rounded-xl transition disabled:opacity-50"
                          >
                            <XCircle className="w-4 h-4" /> Request Changes
                          </button>
                        </div>
                      </div>
                    )}

                    {a.client_notes && (
                      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-800">
                        <span className="font-medium">Your note: </span>{a.client_notes}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Content Approvals</h1>
        <p className="text-sm text-slate-500">Review and approve content before it goes live.</p>
      </div>

      {pending.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-3">
            Needs your review ({pending.length})
          </h2>
          <div className="space-y-3">
            {pending.map(a => <ApprovalCard key={a.id} a={a} />)}
          </div>
        </div>
      )}

      {reviewed.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-3">Previously reviewed</h2>
          <div className="space-y-3">
            {reviewed.map(a => <ApprovalCard key={a.id} a={a} />)}
          </div>
        </div>
      )}

      {approvals.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <CheckCircle className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">No content pending review right now.</p>
          <p className="text-sm text-slate-400 mt-1">Your account manager will share content here when it&apos;s ready.</p>
        </div>
      )}
    </div>
  )
}
