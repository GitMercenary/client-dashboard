'use client'

import { useState, useEffect } from 'react'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, Users, MousePointerClick, Lock } from 'lucide-react'
import Link from 'next/link'

interface Props {
  hasAnalytics: boolean
  ga4PropertyId: string | null
}

interface AnalyticsData {
  sessions: number
  users: number
  conversions: number
  bounceRate: number
  chartData: { date: string; sessions: number; users: number }[]
  topPages: { page: string; views: number }[]
}

export default function AnalyticsClient({ hasAnalytics, ga4PropertyId }: Props) {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState('30d')
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    if (!hasAnalytics || !ga4PropertyId) { setLoading(false); return }

    async function fetchData() {
      setLoading(true)
      try {
        const res = await fetch(`/api/analytics?propertyId=${ga4PropertyId}&range=${dateRange}`)
        const json = await res.json()
        setData(json)
      } catch {
        setData(null)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [hasAnalytics, ga4PropertyId, dateRange])

  // No analytics service
  if (!hasAnalytics) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7 text-slate-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Analytics not activated</h2>
          <p className="text-slate-500 max-w-md mx-auto mb-6">
            Our Analytics & Reporting service gives you a live GA4 dashboard, monthly reports and performance insights — all in plain English.
          </p>
          <a
            href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}?text=Hi! I'd like to know more about the Analytics service.`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-medium px-6 py-3 rounded-xl transition"
          >
            Talk to us about Analytics
          </a>
        </div>
      </div>
    )
  }

  const TABS = ['overview', 'traffic', 'pages']

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Analytics</h1>
          <p className="text-sm text-slate-500">Your website performance at a glance.</p>
        </div>
        <div className="flex gap-2">
          {[
            { label: 'Last 7 days', value: '7d' },
            { label: 'Last 30 days', value: '30d' },
            { label: 'Last 90 days', value: '90d' },
          ].map(r => (
            <button
              key={r.value}
              onClick={() => setDateRange(r.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                dateRange === r.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition ${
              activeTab === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1,2,3].map(i => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-1/2 mb-3" />
              <div className="h-8 bg-slate-200 rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : data ? (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {[
              { label: 'Sessions', value: data.sessions.toLocaleString(), icon: TrendingUp, color: 'blue' },
              { label: 'Users', value: data.users.toLocaleString(), icon: Users, color: 'green' },
              { label: 'Conversions', value: data.conversions.toLocaleString(), icon: MousePointerClick, color: 'purple' },
              { label: 'Bounce Rate', value: `${data.bounceRate}%`, icon: TrendingUp, color: 'orange' },
            ].map(kpi => (
              <div key={kpi.label} className="bg-white rounded-2xl border border-slate-200 p-5">
                <p className="text-sm text-slate-500 mb-1">{kpi.label}</p>
                <p className="text-2xl font-bold text-slate-900">{kpi.value}</p>
              </div>
            ))}
          </div>

          {/* Chart */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h3 className="font-semibold text-slate-900 mb-1">Sessions over time</h3>
            <p className="text-xs text-slate-400 mb-4">How many people visited your site each day.</p>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={data.chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <Tooltip />
                <Line type="monotone" dataKey="sessions" stroke="#2563eb" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="users" stroke="#10b981" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Top Pages */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h3 className="font-semibold text-slate-900 mb-4">Top Pages</h3>
            <div className="space-y-3">
              {data.topPages.map((p, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-400 w-5">{i + 1}</span>
                  <div className="flex-1">
                    <p className="text-sm text-slate-700 truncate">{p.page}</p>
                    <div className="mt-1 bg-slate-100 rounded-full h-1.5">
                      <div
                        className="bg-blue-500 h-1.5 rounded-full"
                        style={{ width: `${(p.views / data.topPages[0].views) * 100}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-xs text-slate-500 shrink-0">{p.views.toLocaleString()} views</span>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <p className="text-slate-500">Could not load analytics data. Your GA4 connection may still be setting up.</p>
        </div>
      )}
    </div>
  )
}
