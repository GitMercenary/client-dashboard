import { createClient } from '@/lib/supabase/server'
import { formatDate } from '@/lib/utils'
import Link from 'next/link'
import { Plus, CheckCircle, Clock, XCircle } from 'lucide-react'

const STATUS_ICON: Record<string, typeof CheckCircle> = {
  approved: CheckCircle, pending: Clock, changes_requested: XCircle,
}
const STATUS_COLOR: Record<string, string> = {
  approved: 'text-green-600 bg-green-50',
  pending: 'text-yellow-600 bg-yellow-50',
  changes_requested: 'text-red-600 bg-red-50',
}

export default async function AdminContentPage() {
  const supabase = await createClient()
  const { data: content } = await supabase
    .from('content_approvals')
    .select('*, profiles(full_name, company_name)')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Content for Approval</h1>
        <Link href="/admin/content/new"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-4 py-2 rounded-xl transition">
          <Plus className="w-4 h-4" /> Upload Content
        </Link>
      </div>

      <div className="space-y-3">
        {content?.map(item => {
          const Icon = STATUS_ICON[item.status] || Clock
          return (
            <div key={item.id} className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-4">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${STATUS_COLOR[item.status]}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-800 text-sm">{item.title}</p>
                <p className="text-xs text-slate-400">
                  {(item.profiles as unknown as { full_name: string; company_name: string })?.company_name || (item.profiles as unknown as { full_name: string; company_name: string })?.full_name} · {item.type.replace('_', ' ')} · {formatDate(item.created_at)}
                </p>
              </div>
              {item.client_notes && (
                <div className="hidden md:block max-w-xs">
                  <p className="text-xs text-amber-700 bg-amber-50 px-2 py-1 rounded-lg truncate">
                    Note: {item.client_notes}
                  </p>
                </div>
              )}
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize shrink-0 ${STATUS_COLOR[item.status]}`}>
                {item.status.replace('_', ' ')}
              </span>
            </div>
          )
        })}
        {(!content || content.length === 0) && (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-400 text-sm">
            No content uploaded yet.
          </div>
        )}
      </div>
    </div>
  )
}
