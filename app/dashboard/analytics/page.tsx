import { createClient } from '@/lib/supabase/server'
import AnalyticsClient from './AnalyticsClient'

export default async function AnalyticsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  // Check if client has analytics service
  const { data: analyticsService } = await supabase
    .from('client_services')
    .select('*, services!inner(slug)')
    .eq('client_id', user.id)
    .eq('services.slug', 'analytics')
    .eq('status', 'active')
    .single()

  const ga4PropertyId = analyticsService?.ga4_property_id || null
  const hasAnalytics = !!analyticsService

  return <AnalyticsClient hasAnalytics={hasAnalytics} ga4PropertyId={ga4PropertyId} />
}
