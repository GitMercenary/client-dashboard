'use client'

import { Bell, MessageCircle } from 'lucide-react'

interface TopBarProps {
  profile: { full_name?: string; company_name?: string } | null
}

export default function TopBar({ profile }: TopBarProps) {
  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <header className="h-16 bg-deep-obsidian border-b border-warm-sand/10 flex items-center justify-between px-6 shrink-0">
      <div>
        <p className="font-hanken font-semibold text-cloud-dancer">
          {greeting()}, {profile?.full_name?.split(' ')[0] || 'there'} 👋
        </p>
        <p className="text-xs text-cloud-dancer/40">Here&apos;s what&apos;s happening with your marketing today.</p>
      </div>

      <div className="flex items-center gap-2">
        <a
          href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white text-sm font-medium px-3 py-1.5 rounded-lg transition"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Chat with us</span>
        </a>
        <button className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-white/5 transition relative">
          <Bell className="w-4 h-4 text-cloud-dancer/50" />
        </button>
        <div className="w-9 h-9 rounded-full bg-warm-sand flex items-center justify-center text-deep-obsidian text-sm font-bold">
          {profile?.full_name?.[0]?.toUpperCase() || '?'}
        </div>
      </div>
    </header>
  )
}
