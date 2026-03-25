import { NextResponse } from 'next/server';
import { hasRoleAccess, verifyAuth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await verifyAuth();
    if (!auth || !hasRoleAccess(auth.role, 'sales')) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const admin = supabaseAdmin();
    const { data, error } = await admin
      .from('audit_logs')
      .select('*')
      .eq('lead_id', params.id)
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      return NextResponse.json({ success: false, message: 'Failed to fetch audit logs' }, { status: 500 });
    }

    return NextResponse.json({ success: true, data: data || [] }, { status: 200 });
  } catch {
    return NextResponse.json({ success: false, message: 'Internal server error' }, { status: 500 });
  }
}
