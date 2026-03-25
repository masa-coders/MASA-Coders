import { NextRequest, NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';
import { errorResponse, successResponse } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const auth = await verifyAuth();
    if (!auth) {
      return NextResponse.json(
        errorResponse('Unauthorized'),
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = Number(searchParams.get('page') || '1');
    const pageSize = Number(searchParams.get('pageSize') || '20');
    const stage = searchParams.get('stage');
    const source = searchParams.get('source');
    const query = searchParams.get('q');

    const start = (page - 1) * pageSize;
    const end = start + pageSize - 1;

    const admin = supabaseAdmin();
    let builder = admin
      .from('leads')
      .select('*', { count: 'exact' })
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .range(start, end);

    if (stage && stage !== 'all') {
      builder = builder.eq('stage', stage);
    }

    if (source && source !== 'all') {
      builder = builder.eq('source', source);
    }

    if (query) {
      builder = builder.or(`name.ilike.%${query}%,email.ilike.%${query}%`);
    }

    const { data, error, count } = await builder;

    if (error) {
      if (process.env.NODE_ENV !== 'production') {
        return NextResponse.json(
          successResponse(
            {
              leads: [],
              pagination: {
                page,
                pageSize,
                total: 0,
              },
              kpis: {
                totalLeads: 0,
                newLeads: 0,
                contactedLeads: 0,
                wonDeals: 0,
                slaBreaches: 0,
                avgDealSize: 0,
              },
              demoMode: true,
            },
            'Leads fetched in demo mode (database unavailable)'
          ),
          { status: 200 }
        );
      }

      return NextResponse.json(
        errorResponse('Failed to fetch leads'),
        { status: 500 }
      );
    }

    const safeData = data || [];
    const kpis = {
      totalLeads: count || 0,
      newLeads: safeData.filter((lead) => !lead.contacted).length,
      contactedLeads: safeData.filter((lead) => lead.contacted).length,
      wonDeals: safeData.filter((lead) => lead.stage === 'won').length,
      slaBreaches: safeData.filter((lead) => {
        if (lead.contacted) return false;
        if (!lead.next_follow_up_at) return false;
        return new Date(lead.next_follow_up_at).getTime() < Date.now();
      }).length,
      avgDealSize: safeData
        .filter((lead) => Number(lead.estimated_value) > 0)
        .reduce((acc, lead, _, arr) => acc + Number(lead.estimated_value) / (arr.length || 1), 0),
    };

    return NextResponse.json(
      successResponse(
        {
          leads: safeData,
          pagination: {
            page,
            pageSize,
            total: count || 0,
          },
          kpis,
        },
        'Leads fetched successfully'
      ),
      { status: 200 }
    );
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      errorResponse('Internal server error'),
      { status: 500 }
    );
  }
}
