import { createClient } from '@/lib/supabase/server'
import NewContentClient from './NewContentClient'

export default async function NewContentPage() {
  const supabase = await createClient()
  const { data: clients } = await supabase
    .from('profiles')
    .select('id, full_name, company_name')
    .eq('role', 'client')
    .order('full_name')

  return <NewContentClient clients={clients || []} />
}
