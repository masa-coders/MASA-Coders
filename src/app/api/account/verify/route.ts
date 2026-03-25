import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { errorResponse, successResponse } from '@/lib/utils';

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token') || '';
  if (!token) {
    return NextResponse.json(errorResponse('Missing verification token'), { status: 400 });
  }

  const admin = supabaseAdmin();
  const { data: tokenRow, error: tokenError } = await admin
    .from('client_account_tokens')
    .select('id, user_id, expires_at, used_at, token_type')
    .eq('token', token)
    .eq('token_type', 'verify_email')
    .maybeSingle();

  if (tokenError || !tokenRow) {
    return NextResponse.json(errorResponse('Invalid or expired verification token.'), { status: 400 });
  }

  if (tokenRow.used_at || new Date(tokenRow.expires_at).getTime() < Date.now()) {
    return NextResponse.json(errorResponse('Invalid or expired verification token.'), { status: 400 });
  }

  const { error: updateError } = await admin
    .from('client_users')
    .update({ email_verified: true, updated_at: new Date().toISOString() })
    .eq('id', tokenRow.user_id);

  if (updateError) {
    return NextResponse.json(errorResponse('Failed to verify email.'), { status: 500 });
  }

  await admin
    .from('client_account_tokens')
    .update({ used_at: new Date().toISOString() })
    .eq('id', tokenRow.id);

  return NextResponse.json(successResponse({}, 'Email verified successfully.'), { status: 200 });
}
