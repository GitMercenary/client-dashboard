import { createClient } from '@/lib/supabase/server'
import { formatDate } from '@/lib/utils'
import Link from 'next/link'
import { Plus, ExternalLink } from 'lucide-react'

export default async function AdminClientsPage() {
  const supabase = await createClient()

  const { data: clients } = await supabase
    .from('profiles')
    .select('*, client_services(count)')
    .eq('role', 'client')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Clients ({clients?.length || 0})</h1>
        <Link href="/admin/clients/new"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-4 py-2 rounded-xl transition">
          <Plus className="w-4 h-4" /> Add Client
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Client</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Company</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden lg:table-cell">Joined</th>
              <th className="text-center px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Services</th>
              <th className="text-center px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Onboarded</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {clients?.map(client => (
              <tr key={client.id} className="hover:bg-slate-50 transition">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs shrink-0">
                      {client.full_name?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">{client.full_name || 'Unnamed'}</p>
                      <p className="text-xs text-slate-400">{client.phone || '—'}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4 text-slate-600 hidden md:table-cell">{client.company_name || '—'}</td>
                <td className="px-5 py-4 text-slate-400 text-xs hidden lg:table-cell">{formatDate(client.created_at)}</td>
                <td className="px-5 py-4 text-center">
                  <span className="text-slate-600 font-medium">{(client.client_services as unknown as {count: number}[])?.[0]?.count || 0}</span>
                </td>
                <td className="px-5 py-4 text-center">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    client.onboarding_completed ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {client.onboarding_completed ? 'Yes' : 'Pending'}
                  </span>
                </td>
                <td className="px-5 py-4 text-right">
                  <Link href={`/admin/clients/${client.id}`}
                    className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-medium transition">
                    Manage <ExternalLink className="w-3 h-3" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(!clients || clients.length === 0) && (
          <div className="p-10 text-center text-slate-400 text-sm">No clients yet. Add your first client.</div>
        )}
      </div>
    </div>
  )
}
