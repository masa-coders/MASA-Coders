import bcrypt from 'bcryptjs';
import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { errorResponse, successResponse } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const token = String(body.token || '');
    const newPassword = String(body.newPassword || '');

    if (!token || !newPassword) {
      return NextResponse.json(errorResponse('Token and new password are required.'), { status: 400 });
    }

    if (newPassword.length < 8 || newPassword.length > 128) {
      return NextResponse.json(errorResponse('Password must be 8-128 characters.'), { status: 400 });
    }

    const admin = supabaseAdmin();
    const { data: tokenRow, error: tokenError } = await admin
      .from('client_account_tokens')
      .select('id, user_id, expires_at, used_at, token_type')
      .eq('token', token)
      .eq('token_type', 'reset_password')
      .maybeSingle();

    if (tokenError || !tokenRow) {
      return NextResponse.json(errorResponse('Invalid or expired reset token.'), { status: 400 });
    }

    if (tokenRow.used_at || new Date(tokenRow.expires_at).getTime() < Date.now()) {
      return NextResponse.json(errorResponse('Invalid or expired reset token.'), { status: 400 });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    const { error: updateError } = await admin
      .from('client_users')
      .update({
        password_hash: passwordHash,
        updated_at: new Date().toISOString(),
      })
      .eq('id', tokenRow.user_id);

    if (updateError) {
      return NextResponse.json(errorResponse('Failed to reset password.'), { status: 500 });
    }

    await admin
      .from('client_account_tokens')
      .update({ used_at: new Date().toISOString() })
      .eq('id', tokenRow.id);

    return NextResponse.json(successResponse({}, 'Password reset successful. You can now login.'), { status: 200 });
  } catch {
    return NextResponse.json(errorResponse('Internal server error'), { status: 500 });
  }
}
