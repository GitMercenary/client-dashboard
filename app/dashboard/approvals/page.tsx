import { createClient } from '@/lib/supabase/server'
import ApprovalsClient from './ApprovalsClient'

export default async function ApprovalsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: approvals } = await supabase
    .from('content_approvals')
    .select('*')
    .eq('client_id', user.id)
    .order('created_at', { ascending: false })

  return <ApprovalsClient approvals={approvals || []} />
}
