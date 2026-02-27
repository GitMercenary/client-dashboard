import { createClient } from '@/lib/supabase/server'
import { TrendingUp, Users, DollarSign, ArrowUpRight, Sparkles, Clock, CheckCircle, AlertCircle } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'
import Link from 'next/link'

async function getDashboardData(userId: string) {
  const supabase = await createClient()
  const [services, invoices, approvals, recommendations] = await Promise.all([
    supabase.from('client_services').select('*, services(name, icon)').eq('client_id', userId),
    supabase.from('invoices').select('*').eq('client_id', userId).order('created_at', { ascending: false }).limit(3),
    supabase.from('content_approvals').select('*').eq('client_id', userId).eq('status', 'pending').limit(3),
    supabase.from('recommendations').select('*, services(name)').eq('client_id', userId).eq('dismissed', false).limit(1),
  ])
  return {
    services: services.data || [],
    invoices: invoices.data || [],
    approvals: approvals.data || [],
    recommendations: recommendations.data || [],
  }
}

const statusColor: Record<string, string> = {
  active: 'bg-green-100 text-green-700',
  paused: 'bg-yellow-100 text-yellow-700',
  pending: 'bg-blue-100 text-blue-700',
  completed: 'bg-slate-100 text-slate-600',
}

const invoiceStatusColor: Record<string, string> = {
  paid: 'bg-green-100 text-green-700',
  due: 'bg-yellow-100 text-yellow-700',
  overdue: 'bg-red-100 text-red-700',
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { services, invoices, approvals, recommendations } = await getDashboardData(user.id)

  const activeServices = services.filter(s => s.status === 'active').length
  const pendingApprovals = approvals.length
  const overdueInvoices = invoices.filter(i => i.status === 'overdue').length

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-500">Active Services</span>
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-blue-600" />
            </div>
          </div>
          <p className="text-3xl font-bold text-slate-900">{activeServices}</p>
          <p className="text-xs text-slate-400 mt-1">of {services.length} total services</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-500">Pending Approvals</span>
            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
              <Clock className="w-4 h-4 text-orange-600" />
            </div>
          </div>
          <p className="text-3xl font-bold text-slate-900">{pendingApprovals}</p>
          <p className="text-xs text-slate-400 mt-1">content pieces awaiting review</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-500">Overdue Invoices</span>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${overdueInvoices > 0 ? 'bg-red-100' : 'bg-green-100'}`}>
              <DollarSign className={`w-4 h-4 ${overdueInvoices > 0 ? 'text-red-600' : 'text-green-600'}`} />
            </div>
          </div>
          <p className="text-3xl font-bold text-slate-900">{overdueInvoices}</p>
          <p className="text-xs text-slate-400 mt-1">{overdueInvoices === 0 ? 'All payments up to date' : 'requires attention'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Services */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">Your Services</h2>
            <Link href="/dashboard/services" className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
              View all <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {services.length === 0 ? (
            <p className="text-slate-400 text-sm py-6 text-center">No services added yet. Your account manager will set these up shortly.</p>
          ) : (
            <div className="space-y-3">
              {services.map(s => (
                <div key={s.id} className="flex items-center justify-between py-2.5 border-b border-slate-100 last:border-0">
                  <div>
                    <p className="font-medium text-slate-800 text-sm">{s.services?.name}</p>
                    {s.start_date && <p className="text-xs text-slate-400">Since {formatDate(s.start_date)}</p>}
                  </div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${statusColor[s.status] || statusColor.pending}`}>
                    {s.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Pending Approvals */}
          {approvals.length > 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle className="w-4 h-4 text-orange-600" />
                <h3 className="font-semibold text-orange-900 text-sm">Needs your approval</h3>
              </div>
              {approvals.map(a => (
                <div key={a.id} className="text-xs text-orange-700 py-1.5 border-b border-orange-200 last:border-0">
                  {a.title}
                </div>
              ))}
              <Link href="/dashboard/approvals" className="mt-2 text-xs text-orange-700 font-semibold flex items-center gap-1 hover:text-orange-900">
                Review now <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
          )}

          {/* Recent Invoices */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-slate-900 text-sm">Recent Invoices</h3>
              <Link href="/dashboard/payments" className="text-xs text-blue-600 hover:text-blue-700">View all</Link>
            </div>
            {invoices.length === 0 ? (
              <p className="text-xs text-slate-400 py-2">No invoices yet.</p>
            ) : (
              <div className="space-y-2">
                {invoices.map(inv => (
                  <div key={inv.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-slate-700">{inv.invoice_number}</p>
                      <p className="text-xs text-slate-400">{formatDate(inv.due_date || inv.created_at)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold text-slate-900">{formatCurrency(inv.amount)}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${invoiceStatusColor[inv.status] || invoiceStatusColor.due}`}>
                        {inv.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recommendation card */}
          {recommendations.length > 0 && (
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-4 text-white">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4" />
                <span className="text-xs font-semibold uppercase tracking-wide opacity-80">Suggested for you</span>
              </div>
              <p className="text-sm font-medium">{recommendations[0].services?.name}</p>
              <p className="text-xs opacity-80 mt-1">{recommendations[0].reason}</p>
              <Link href="/dashboard/recommendations" className="mt-3 text-xs font-semibold underline block">
                Learn more →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
