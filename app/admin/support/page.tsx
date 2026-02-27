import { createClient } from '@/lib/supabase/server'
import AdminSupportClient from './AdminSupportClient'

export default async function AdminSupportPage() {
  const supabase = await createClient()
  const [{ data: clients }, { data: logs }] = await Promise.all([
    supabase.from('profiles').select('id, full_name, company_name').eq('role', 'client').order('full_name'),
    supabase.from('support_log').select('*, profiles(full_name, company_name)').order('created_at', { ascending: false }),
  ])

  return <AdminSupportClient clients={clients || []} logs={logs || []} />
}
