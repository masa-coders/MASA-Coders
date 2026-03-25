import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Best-effort analytics storage; no hard failure for client.
    try {
      const admin = supabaseAdmin();
      await admin.from('analytics_events').insert({
        event_type: body.type || 'unknown',
        payload: body,
        created_at: new Date().toISOString(),
      });
    } catch {
      // Optional table. Ignore write errors to keep endpoint resilient.
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch {
    return NextResponse.json({ success: true }, { status: 200 });
  }
}
