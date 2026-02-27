import { createClient } from '@/lib/supabase/server'
import NewInvoiceClient from './NewInvoiceClient'

export default async function NewInvoicePage() {
  const supabase = await createClient()
  const { data: clients } = await supabase
    .from('profiles')
    .select('id, full_name, company_name')
    .eq('role', 'client')
    .order('full_name')

  return <NewInvoiceClient clients={clients || []} />
}
