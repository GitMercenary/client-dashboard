'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { LayoutDashboard, Users, FileText, CheckSquare, Lightbulb, Headphones, PlusCircle, LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

const NAV = [
  { href: '/admin', icon: LayoutDashboard, label: 'Overview' },
  { href: '/admin/clients', icon: Users, label: 'Clients' },
  { href: '/admin/requests', icon: PlusCircle, label: 'Service Requests' },
  { href: '/admin/invoices', icon: FileText, label: 'Invoices' },
  { href: '/admin/content', icon: CheckSquare, label: 'Content' },
  { href: '/admin/recommendations', icon: Lightbulb, label: 'Recommendations' },
  { href: '/admin/support', icon: Headphones, label: 'Support Log' },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function logout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className="w-52 bg-slate-ui text-white flex flex-col border-r border-warm-sand/10">
      <div className="p-4 border-b border-warm-sand/10 h-14 flex items-center gap-2">
        <div className="w-7 h-7 flex items-center justify-center shrink-0">
          <Image src="/favicon.svg" alt="BAT" width={24} height={24} />
        </div>
        <span className="text-sm font-unbounded font-semibold text-cloud-dancer">Admin</span>
      </div>
      <nav className="flex-1 p-3 space-y-0.5">
        {NAV.map(({ href, icon: Icon, label }) => {
          const isActive = href === '/admin' ? pathname === '/admin' : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition',
                isActive ? 'bg-warm-sand text-deep-obsidian' : 'text-cloud-dancer/50 hover:bg-white/5 hover:text-cloud-dancer'
              )}
            >
              <Icon className="w-4 h-4" /> {label}
            </Link>
          )
        })}
      </nav>
      <div className="p-3 border-t border-warm-sand/10">
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-cloud-dancer/50 hover:bg-white/5 hover:text-cloud-dancer transition"
        >
          <LogOut className="w-4 h-4" /> Sign out
        </button>
      </div>
    </aside>
  )
}
