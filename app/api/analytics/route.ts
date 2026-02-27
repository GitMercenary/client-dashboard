import { NextRequest, NextResponse } from 'next/server'
import { BetaAnalyticsDataClient } from '@google-analytics/data'

const analyticsClient = new BetaAnalyticsDataClient({
  credentials: {
    client_email: process.env.GOOGLE_CLIENT_EMAIL,
    private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  },
})

const RANGE_DAYS: Record<string, string> = {
  '7d': '7daysAgo',
  '30d': '30daysAgo',
  '90d': '90daysAgo',
}

export async function GET(req: NextRequest) {
  const propertyId = req.nextUrl.searchParams.get('propertyId')
  const range = req.nextUrl.searchParams.get('range') || '30d'

  if (!propertyId) {
    return NextResponse.json({ error: 'Missing propertyId' }, { status: 400 })
  }

  try {
    const startDate = RANGE_DAYS[range] || '30daysAgo'

    // Fetch overview metrics
    const [overviewRes, timelineRes, pagesRes] = await Promise.all([
      analyticsClient.runReport({
        property: `properties/${propertyId}`,
        dateRanges: [{ startDate, endDate: 'today' }],
        metrics: [
          { name: 'sessions' },
          { name: 'activeUsers' },
          { name: 'conversions' },
          { name: 'bounceRate' },
        ],
      }),
      analyticsClient.runReport({
        property: `properties/${propertyId}`,
        dateRanges: [{ startDate, endDate: 'today' }],
        dimensions: [{ name: 'date' }],
        metrics: [{ name: 'sessions' }, { name: 'activeUsers' }],
        orderBys: [{ dimension: { dimensionName: 'date' } }],
      }),
      analyticsClient.runReport({
        property: `properties/${propertyId}`,
        dateRanges: [{ startDate, endDate: 'today' }],
        dimensions: [{ name: 'pagePath' }],
        metrics: [{ name: 'screenPageViews' }],
        orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
        limit: 10,
      }),
    ])

    const overview = overviewRes[0].rows?.[0]?.metricValues || []
    const chartData = (timelineRes[0].rows || []).map(row => ({
      date: row.dimensionValues?.[0].value?.replace(/(\d{4})(\d{2})(\d{2})/, '$2/$3') || '',
      sessions: parseInt(row.metricValues?.[0].value || '0'),
      users: parseInt(row.metricValues?.[1].value || '0'),
    }))

    const topPages = (pagesRes[0].rows || []).map(row => ({
      page: row.dimensionValues?.[0].value || '/',
      views: parseInt(row.metricValues?.[0].value || '0'),
    }))

    return NextResponse.json({
      sessions: parseInt(overview[0]?.value || '0'),
      users: parseInt(overview[1]?.value || '0'),
      conversions: parseInt(overview[2]?.value || '0'),
      bounceRate: parseFloat(overview[3]?.value || '0').toFixed(1),
      chartData,
      topPages,
    })
  } catch (error: unknown) {
    console.error('GA4 error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    )
  }
}
