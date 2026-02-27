import { createClient } from '@/lib/supabase/server'
import NewRecommendationClient from './NewRecommendationClient'

export default async function AdminRecommendationsPage() {
  const supabase = await createClient()
  const [{ data: clients }, { data: services }, { data: existing }] = await Promise.all([
    supabase.from('profiles').select('id, full_name, company_name').eq('role', 'client').order('full_name'),
    supabase.from('services').select('id, name, slug').order('name'),
    supabase.from('recommendations').select('*, profiles(full_name, company_name), services(name)').eq('dismissed', false).order('created_at', { ascending: false }),
  ])

  return <NewRecommendationClient clients={clients || []} services={services || []} existing={existing || []} />
}
