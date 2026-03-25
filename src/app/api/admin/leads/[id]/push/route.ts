import { NextRequest, NextResponse } from 'next/server';
import { hasRoleAccess, verifyAuth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';
import { errorResponse, successResponse } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function POST(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await verifyAuth();
    if (!auth || !hasRoleAccess(auth.role, 'sales')) {
      return NextResponse.json(errorResponse('Unauthorized'), { status: 401 });
    }

    const webhook = process.env.LEAD_WEBHOOK_URL;
    if (!webhook) {
      return NextResponse.json(errorResponse('Webhook URL not configured'), { status: 400 });
    }

    const admin = supabaseAdmin();
    const { data: lead, error } = await admin
      .from('leads')
      .select('*')
      .eq('id', params.id)
      .single();

    if (error || !lead) {
      return NextResponse.json(errorResponse('Lead not found'), { status: 404 });
    }

    const webhookResponse = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'lead.push', lead }),
    });

    if (!webhookResponse.ok) {
      return NextResponse.json(errorResponse('Failed to push webhook'), { status: 502 });
    }

    return NextResponse.json(successResponse({}, 'Lead pushed to webhook'), { status: 200 });
  } catch {
    return NextResponse.json(errorResponse('Internal server error'), { status: 500 });
  }
}
