import { createClient } from '@/lib/supabase/server'
import { formatDate } from '@/lib/utils'
import { Clock, Check, X, MessageCircle } from 'lucide-react'

const STATUS_COLOR: Record<string, string> = {
  pending:   'bg-yellow-100 text-yellow-700',
  contacted: 'bg-blue-100 text-blue-700',
  added:     'bg-green-100 text-green-700',
  declined:  'bg-slate-100 text-slate-500',
}

export default async function AdminRequestsPage() {
  const supabase = await createClient()

  const { data: requests } = await supabase
    .from('service_requests')
    .select('*, profiles(full_name, company_name, phone), services(name)')
    .order('created_at', { ascending: false })

  const pending = (requests || []).filter(r => r.status === 'pending')

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Service Requests</h1>
          <p className="text-sm text-slate-500">Clients who want to add services to their plan.</p>
        </div>
        {pending.length > 0 && (
          <span className="bg-red-100 text-red-700 text-xs font-bold px-3 py-1 rounded-full">
            {pending.length} pending
          </span>
        )}
      </div>

      <div className="space-y-3">
        {(requests || []).map(req => {
          const client = req.profiles as unknown as { full_name: string; company_name: string; phone: string }
          const waMsg = encodeURIComponent(
            `Hi ${client?.full_name?.split(' ')[0] || 'there'}! We received your request to add ${(req.services as unknown as { name: string })?.name} to your plan. Let me share the pricing details with you.`
          )
          return (
            <div key={req.id} className="bg-white rounded-2xl border border-slate-200 p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-slate-900">
                      {(req.services as unknown as { name: string })?.name}
                    </p>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${STATUS_COLOR[req.status]}`}>
                      {req.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 mb-1">
                    {client?.company_name || client?.full_name}
                    {client?.phone && <span className="text-slate-400"> · {client.phone}</span>}
                  </p>
                  {req.message && (
                    <div className="bg-slate-50 rounded-lg p-3 text-sm text-slate-600 mt-2 italic">
                      &ldquo;{req.message}&rdquo;
                    </div>
                  )}
                  <p className="text-xs text-slate-400 mt-2">{formatDate(req.created_at)}</p>
                </div>

                {req.status === 'pending' && (
                  <a
                    href={`https://wa.me/${client?.phone?.replace(/\D/g, '')}?text=${waMsg}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 inline-flex items-center gap-1.5 bg-green-500 hover:bg-green-600 text-white text-xs font-medium px-3 py-2 rounded-xl transition"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> Reply on WhatsApp
                  </a>
                )}
              </div>
            </div>
          )
        })}

        {(!requests || requests.length === 0) && (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-400 text-sm">
            No service requests yet.
          </div>
        )}
      </div>
    </div>
  )
}
