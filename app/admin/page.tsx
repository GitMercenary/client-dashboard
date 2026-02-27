import { createClient } from '@/lib/supabase/server'
import { Users, FileText, CheckSquare, AlertCircle } from 'lucide-react'
import Link from 'next/link'

export default async function AdminOverviewPage() {
  const supabase = await createClient()

  const [clients, invoices, approvals] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact' }).eq('role', 'client'),
    supabase.from('invoices').select('id, status, amount').in('status', ['due', 'overdue']),
    supabase.from('content_approvals').select('id', { count: 'exact' }).eq('status', 'pending'),
  ])

  const totalClients = clients.count || 0
  const pendingApprovals = approvals.count || 0
  const dueInvoices = invoices.data || []
  const totalDue = dueInvoices.reduce((s, i) => s + i.amount, 0)

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <h1 className="text-xl font-bold text-slate-900">Admin Overview</h1>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Clients', value: totalClients, icon: Users, color: 'blue', href: '/admin/clients' },
          { label: 'Pending Approvals', value: pendingApprovals, icon: CheckSquare, color: 'orange', href: '/admin/content' },
          { label: 'Unpaid Invoices', value: dueInvoices.length, icon: FileText, color: 'red', href: '/admin/invoices' },
          { label: 'Outstanding', value: `₹${(totalDue / 1000).toFixed(0)}K`, icon: AlertCircle, color: 'purple', href: '/admin/invoices' },
        ].map(card => (
          <Link key={card.label} href={card.href}>
            <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-slate-300 transition cursor-pointer">
              <p className="text-sm text-slate-500 mb-1">{card.label}</p>
              <p className="text-2xl font-bold text-slate-900">{card.value}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-3">Quick Actions</h2>
          <div className="space-y-2">
            {[
              { label: 'Add a new client', href: '/admin/clients/new' },
              { label: 'Create an invoice', href: '/admin/invoices/new' },
              { label: 'Upload content for approval', href: '/admin/content/new' },
              { label: 'Add a recommendation', href: '/admin/recommendations/new' },
              { label: 'Log a support ticket', href: '/admin/support/new' },
            ].map(a => (
              <Link key={a.href} href={a.href}
                className="block text-sm text-blue-600 hover:text-blue-700 py-1.5 border-b border-slate-100 last:border-0 transition">
                → {a.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
