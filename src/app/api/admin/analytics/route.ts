import { NextRequest, NextResponse } from 'next/server';
import { hasRoleAccess, verifyAuth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAuth();
    if (!auth || !hasRoleAccess(auth.role, 'sales')) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const admin = supabaseAdmin();
    const { searchParams } = new URL(request.url);
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    const fromDate = from ? new Date(from) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const toDate = to ? new Date(to) : new Date();

    const [{ data: events, error: eventsError }, { data: leads, error: leadsError }, { data: wonLeads, error: wonError }] = await Promise.all([
      admin
        .from('analytics_events')
        .select('*')
        .gte('created_at', fromDate.toISOString())
        .lte('created_at', toDate.toISOString())
        .order('created_at', { ascending: false })
        .limit(3000),
      admin
        .from('leads')
        .select('*')
        .is('deleted_at', null)
        .gte('created_at', fromDate.toISOString())
        .lte('created_at', toDate.toISOString())
        .order('created_at', { ascending: false })
        .limit(3000),
      admin
        .from('leads')
        .select('*')
        .is('deleted_at', null)
        .eq('stage', 'won')
        .gte('created_at', fromDate.toISOString())
        .lte('created_at', toDate.toISOString())
        .limit(3000),
    ]);

    if ((eventsError || leadsError || wonError) && process.env.NODE_ENV !== 'production') {
      return NextResponse.json(
        {
          success: true,
          data: {
            totals: {
              pageViews: 0,
              leads: 0,
              conversionRate: 0,
              events: 0,
            },
            funnel: {
              visitors: 0,
              leads: 0,
              contacted: 0,
              won: 0,
            },
            range: {
              from: fromDate.toISOString(),
              to: toDate.toISOString(),
            },
            webVitals: [],
            topPages: [],
            sourceAttribution: [],
            recentEvents: [],
            demoMode: true,
          },
        },
        { status: 200 }
      );
    }

    const safeEvents = events || [];
    const safeLeads = leads || [];

    const pageViews = safeEvents.filter((event) => event.event_type === 'page_view').length;
    const webVitalEvents = safeEvents.filter((event) => event.event_type === 'web_vital');

    const vitalsByName = webVitalEvents.reduce<Record<string, { total: number; count: number }>>((acc, event) => {
      const metricName = String(event.payload?.metric || 'unknown');
      const value = Number(event.payload?.value || 0);
      if (!acc[metricName]) {
        acc[metricName] = { total: 0, count: 0 };
      }
      acc[metricName].total += value;
      acc[metricName].count += 1;
      return acc;
    }, {});

    const webVitals = Object.entries(vitalsByName).map(([name, stats]) => ({
      name,
      avg: stats.count ? Number((stats.total / stats.count).toFixed(2)) : 0,
      samples: stats.count,
    }));

    const conversionRate = pageViews > 0 ? Number(((safeLeads.length / pageViews) * 100).toFixed(2)) : 0;
    const contacted = safeLeads.filter((lead) => lead.contacted).length;
    const won = (wonLeads || []).length;

    const sourceAttribution = safeLeads.reduce<Record<string, number>>((acc, lead) => {
      const source = String(lead.source || 'unknown');
      acc[source] = (acc[source] || 0) + 1;
      return acc;
    }, {});

    const sourceAttributionList = Object.entries(sourceAttribution)
      .sort((a, b) => b[1] - a[1])
      .map(([source, leadsCount]) => ({ source, leads: leadsCount }));

    const topPages = safeEvents
      .filter((event) => event.event_type === 'page_view')
      .reduce<Record<string, number>>((acc, event) => {
        const page = String(event.payload?.pathname || '/');
        acc[page] = (acc[page] || 0) + 1;
        return acc;
      }, {});

    const topPagesList = Object.entries(topPages)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([pathname, views]) => ({ pathname, views }));

    return NextResponse.json(
      {
        success: true,
        data: {
          totals: {
            pageViews,
            leads: safeLeads.length,
            conversionRate,
            events: safeEvents.length,
          },
          funnel: {
            visitors: pageViews,
            leads: safeLeads.length,
            contacted,
            won,
          },
          range: {
            from: fromDate.toISOString(),
            to: toDate.toISOString(),
          },
          webVitals,
          topPages: topPagesList,
          sourceAttribution: sourceAttributionList,
          recentEvents: safeEvents.slice(0, 20),
        },
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json({ success: false, message: 'Internal server error' }, { status: 500 });
  }
}
