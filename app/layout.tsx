import type { Metadata } from 'next'
import { Unbounded, Hanken_Grotesk } from 'next/font/google'
import './globals.css'

// All pages require auth context — disable static prerendering
export const dynamic = 'force-dynamic'

const unbounded = Unbounded({
  subsets: ['latin'],
  variable: '--font-unbounded',
  display: 'swap',
})

const hankenGrotesk = Hanken_Grotesk({
  subsets: ['latin'],
  variable: '--font-hanken-grotesk',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Client Portal | Black Arrow Technologies',
  description: 'Your marketing dashboard — powered by Black Arrow Technologies',
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${unbounded.variable} ${hankenGrotesk.variable}`}>
      <body>{children}</body>
    </html>
  )
}
