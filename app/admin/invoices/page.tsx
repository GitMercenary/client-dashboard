import { createClient } from '@/lib/supabase/server'
import { formatCurrency, formatDate } from '@/lib/utils'
import Link from 'next/link'
import { Plus } from 'lucide-react'

const STATUS_COLOR: Record<string, string> = {
  paid: 'bg-green-100 text-green-700',
  due: 'bg-yellow-100 text-yellow-700',
  overdue: 'bg-red-100 text-red-700',
  draft: 'bg-slate-100 text-slate-500',
}

export default async function AdminInvoicesPage() {
  const supabase = await createClient()

  const { data: invoices } = await supabase
    .from('invoices')
    .select('*, profiles(full_name, company_name)')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Invoices</h1>
        <Link href="/admin/invoices/new"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-4 py-2 rounded-xl transition">
          <Plus className="w-4 h-4" /> New Invoice
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Invoice #</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Client</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Type</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden lg:table-cell">Due</th>
              <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Amount</th>
              <th className="text-center px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {invoices?.map(inv => (
              <tr key={inv.id} className="hover:bg-slate-50 transition">
                <td className="px-5 py-4 font-medium text-slate-800">{inv.invoice_number}</td>
                <td className="px-5 py-4 text-slate-600 hidden md:table-cell">
                  {(inv.profiles as unknown as { full_name: string; company_name: string })?.company_name || (inv.profiles as unknown as { full_name: string; company_name: string })?.full_name || '—'}
                </td>
                <td className="px-5 py-4 text-slate-500 capitalize hidden sm:table-cell">{inv.type}</td>
                <td className="px-5 py-4 text-slate-400 hidden lg:table-cell">
                  {inv.due_date ? formatDate(inv.due_date) : '—'}
                </td>
                <td className="px-5 py-4 text-right font-semibold text-slate-900">{formatCurrency(inv.amount)}</td>
                <td className="px-5 py-4 text-center">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${STATUS_COLOR[inv.status] || STATUS_COLOR.due}`}>
                    {inv.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(!invoices || invoices.length === 0) && (
          <div className="p-10 text-center text-slate-400 text-sm">No invoices yet.</div>
        )}
      </div>
    </div>
  )
}
