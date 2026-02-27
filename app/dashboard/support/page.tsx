import { createClient } from '@/lib/supabase/server'
import { MessageCircle, Clock, CheckCircle } from 'lucide-react'
import { formatDate } from '@/lib/utils'

export default async function SupportPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: logs } = await supabase
    .from('support_log')
    .select('*')
    .eq('client_id', user.id)
    .order('created_at', { ascending: false })

  const whatsappUrl = `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}?text=Hi! I need help with my account.`

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Support</h1>
        <p className="text-sm text-slate-500">Get in touch with our team directly.</p>
      </div>

      {/* WhatsApp CTA */}
      <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-8 text-center">
        <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <MessageCircle className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Chat with our team on WhatsApp</h2>
        <p className="text-green-100 mb-6 text-sm">
          We typically respond within a few hours during business hours (Mon–Sat, 10am–7pm IST).
        </p>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-white text-green-600 font-semibold px-8 py-3 rounded-xl hover:bg-green-50 transition"
        >
          <MessageCircle className="w-5 h-5" />
          Open WhatsApp Chat
        </a>
      </div>

      {/* Past support log */}
      <div>
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-3">Support History</h2>
        {!logs || logs.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
            <p className="text-slate-400 text-sm">No support interactions logged yet.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
            {logs.map(log => (
              <div key={log.id} className="flex items-center gap-4 px-5 py-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  log.status === 'resolved' ? 'bg-green-100' : 'bg-yellow-100'
                }`}>
                  {log.status === 'resolved'
                    ? <CheckCircle className="w-4 h-4 text-green-600" />
                    : <Clock className="w-4 h-4 text-yellow-600" />
                  }
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-800 text-sm">{log.topic}</p>
                  {log.notes && <p className="text-xs text-slate-400 mt-0.5">{log.notes}</p>}
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-slate-400">{formatDate(log.created_at)}</p>
                  <span className={`text-xs font-medium capitalize ${
                    log.status === 'resolved' ? 'text-green-600' : 'text-yellow-600'
                  }`}>{log.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
