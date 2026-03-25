import { NextResponse } from 'next/server';
import { hasRoleAccess, verifyAuth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';
import { createAuditLog } from '@/lib/ops';

export const dynamic = 'force-dynamic';

export async function POST(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await verifyAuth();
    if (!auth || !hasRoleAccess(auth.role, 'admin')) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const admin = supabaseAdmin();
    const { error } = await admin
      .from('leads')
      .update({ deleted_at: null })
      .eq('id', params.id);

    if (error) {
      return NextResponse.json({ success: false, message: 'Restore failed' }, { status: 500 });
    }

    await createAuditLog('lead_restored', auth.username, params.id);

    return NextResponse.json({ success: true, message: 'Lead restored' }, { status: 200 });
  } catch {
    return NextResponse.json({ success: false, message: 'Internal server error' }, { status: 500 });
  }
}
