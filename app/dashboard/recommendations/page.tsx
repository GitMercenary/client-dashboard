import { createClient } from '@/lib/supabase/server'
import RecommendationsClient from './RecommendationsClient'

export default async function RecommendationsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: recs } = await supabase
    .from('recommendations')
    .select('*, services(name, slug, description)')
    .eq('client_id', user.id)
    .eq('dismissed', false)
    .order('created_at', { ascending: false })

  return <RecommendationsClient recommendations={recs || []} />
}
