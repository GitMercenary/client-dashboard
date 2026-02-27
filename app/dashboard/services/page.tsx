import { createClient } from '@/lib/supabase/server'
import ServicesClient from './ServicesClient'

export default async function ServicesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const [{ data: clientServices }, { data: allServices }, { data: existingRequests }] = await Promise.all([
    supabase.from('client_services').select('*, services(name, slug, description)').eq('client_id', user.id),
    supabase.from('services').select('id, name, slug, description').order('name'),
    supabase.from('service_requests').select('service_id, status').eq('client_id', user.id),
  ])

  return (
    <ServicesClient
      clientServices={clientServices || []}
      allServices={allServices || []}
      existingRequests={existingRequests || []}
    />
  )
}
