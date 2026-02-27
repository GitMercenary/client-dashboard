'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard, BarChart3, Briefcase, CheckSquare,
  CreditCard, Sparkles, Headphones, Settings, LogOut, ChevronLeft
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import Image from 'next/image'

const NAV = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
  { href: '/dashboard/analytics', icon: BarChart3, label: 'Analytics' },
  { href: '/dashboard/services', icon: Briefcase, label: 'My Services' },
  { href: '/dashboard/approvals', icon: CheckSquare, label: 'Content Approvals' },
  { href: '/dashboard/payments', icon: CreditCard, label: 'Payments' },
  { href: '/dashboard/recommendations', icon: Sparkles, label: 'Recommendations' },
  { href: '/dashboard/support', icon: Headphones, label: 'Support' },
  { href: '/dashboard/settings', icon: Settings, label: 'Settings' },
]

interface SidebarProps {
  profile: { full_name?: string; company_name?: string; role?: string } | null
}

export default function Sidebar({ profile }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [collapsed, setCollapsed] = useState(false)

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className={cn(
      'bg-slate-ui text-white flex flex-col transition-all duration-300 relative border-r border-warm-sand/10',
      collapsed ? 'w-16' : 'w-60'
    )}>
      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(c => !c)}
        className="absolute -right-3 top-20 bg-slate-ui border border-warm-sand/20 rounded-full p-1 z-10 hover:border-warm-sand/50 transition"
      >
        <ChevronLeft className={cn('w-3.5 h-3.5 text-warm-sand transition-transform', collapsed && 'rotate-180')} />
      </button>

      {/* Logo */}
      <div className="p-4 border-b border-warm-sand/10 flex items-center gap-3 h-16">
        <div className="w-8 h-8 shrink-0 flex items-center justify-center">
          <Image src="/favicon.svg" alt="BAT" width={28} height={28} />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="text-sm font-unbounded font-semibold text-cloud-dancer truncate">Client Portal</p>
            <p className="text-xs text-warm-sand/70 truncate">{profile?.company_name || 'Your business'}</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {NAV.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group',
                isActive
                  ? 'bg-warm-sand text-deep-obsidian'
                  : 'text-cloud-dancer/50 hover:bg-white/5 hover:text-cloud-dancer'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span>{label}</span>}
              {collapsed && (
                <div className="absolute left-16 bg-slate-ui border border-warm-sand/20 text-cloud-dancer text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap transition z-50">
                  {label}
                </div>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-warm-sand/10">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-cloud-dancer/50 hover:bg-white/5 hover:text-cloud-dancer transition"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Sign out</span>}
        </button>
      </div>
    </aside>
  )
}
