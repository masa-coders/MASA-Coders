import { NextRequest, NextResponse } from 'next/server';
import { hasRoleAccess, verifyAuth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase';
import { errorResponse, successResponse } from '@/lib/utils';
import { createAuditLog } from '@/lib/ops';

export const dynamic = 'force-dynamic';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Verify authentication
    const auth = await verifyAuth();
    if (!auth) {
      return NextResponse.json(
        errorResponse('Unauthorized'),
        { status: 401 }
      );
    }

    const { id } = params;
    const body = await request.json();
    const { contacted, stage, priority, notes, estimated_value, next_follow_up_at, restore } = body;

    if (!hasRoleAccess(auth.role, 'sales')) {
      return NextResponse.json(
        errorResponse('Forbidden: sales role or above required'),
        { status: 403 }
      );
    }

    // Update lead
    const admin = supabaseAdmin();
    const { error } = await admin
      .from('leads')
      .update({
        contacted,
        stage,
        priority,
        notes,
        estimated_value,
        contacted_at: contacted ? new Date().toISOString() : null,
        responded_at: contacted ? new Date().toISOString() : null,
        next_follow_up_at,
        deleted_at: restore ? null : undefined,
      })
      .eq('id', id);

    if (error) {
      return NextResponse.json(
        errorResponse('Failed to update lead'),
        { status: 500 }
      );
    }

    await createAuditLog('lead_updated', auth.username, id, {
      contacted,
      stage,
      priority,
      restore,
    });

    return NextResponse.json(
      successResponse({}, 'Lead updated'),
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

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Verify authentication
    const auth = await verifyAuth();
    if (!auth) {
      return NextResponse.json(
        errorResponse('Unauthorized'),
        { status: 401 }
      );
    }

    if (!hasRoleAccess(auth.role, 'admin')) {
      return NextResponse.json(
        errorResponse('Forbidden: admin role required'),
        { status: 403 }
      );
    }

    const { id } = params;

    // Soft delete lead
    const admin = supabaseAdmin();
    const { error } = await admin
      .from('leads')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      return NextResponse.json(
        errorResponse('Failed to delete lead'),
        { status: 500 }
      );
    }

    await createAuditLog('lead_deleted', auth.username, id);

    return NextResponse.json(
      successResponse({}, 'Lead deleted'),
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
