import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import ClientDetailClient from './ClientDetailClient'

export default async function ClientDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()

  const [{ data: profile }, { data: onboarding }, { data: services }, { data: allServices }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', params.id).single(),
    supabase.from('onboarding').select('*').eq('client_id', params.id).single(),
    supabase.from('client_services').select('*, services(name, slug)').eq('client_id', params.id),
    supabase.from('services').select('*').order('name'),
  ])

  if (!profile) notFound()

  return (
    <ClientDetailClient
      profile={profile}
      onboarding={onboarding}
      clientServices={services || []}
      allServices={allServices || []}
      clientId={params.id}
    />
  )
}
