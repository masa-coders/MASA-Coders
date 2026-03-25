import { randomBytes } from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/rate-limit';
import { supabaseAdmin } from '@/lib/supabase';
import { canSendEmail, sendPasswordResetEmail } from '@/lib/email';
import { errorResponse, sanitizeString, successResponse, validateEmail } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    if (!canSendEmail()) {
      return NextResponse.json(errorResponse('Email service is not configured. Please contact support.'), { status: 503 });
    }

    const forwardedIp = request.headers.get('x-forwarded-for') || 'unknown';
    const ip = forwardedIp.split(',')[0].trim();
    const rate = await checkRateLimit(`account-forgot:${ip}`, 8, 60000);

    if (!rate.allowed) {
      return NextResponse.json(errorResponse('Too many requests. Please try again later.'), { status: 429 });
    }

    const body = await request.json();
    const email = sanitizeString(String(body.email || '')).toLowerCase();

    if (!validateEmail(email)) {
      return NextResponse.json(errorResponse('Invalid email address.'), { status: 400 });
    }

    const admin = supabaseAdmin();
    const { data: user } = await admin
      .from('client_users')
      .select('id, email')
      .eq('email', email)
      .maybeSingle();

    if (!user) {
      return NextResponse.json(successResponse({}, 'If that email exists, a reset link has been prepared.'), { status: 200 });
    }

    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();

    await admin
      .from('client_account_tokens')
      .update({ used_at: new Date().toISOString() })
      .eq('user_id', user.id)
      .eq('token_type', 'reset_password')
      .is('used_at', null);

    const { error } = await admin
      .from('client_account_tokens')
      .insert({
        id: uuidv4(),
        user_id: user.id,
        token,
        token_type: 'reset_password',
        expires_at: expiresAt,
        created_at: new Date().toISOString(),
      });

    if (error) {
      return NextResponse.json(errorResponse('Failed to create reset token.'), { status: 500 });
    }

    const resetPath = `/account/reset-password?token=${encodeURIComponent(token)}`;
    const resetUrl = new URL(resetPath, request.nextUrl.origin).toString();

    try {
      await sendPasswordResetEmail(user.email, resetUrl);
    } catch {
      return NextResponse.json(errorResponse('Unable to send reset email right now.'), { status: 502 });
    }

    return NextResponse.json(
      successResponse(
        process.env.NODE_ENV === 'production'
          ? {}
          : {
              resetPath,
              resetToken: token,
            },
        'If that email exists, a reset link has been prepared.'
      ),
      { status: 200 }
    );
  } catch {
    return NextResponse.json(errorResponse('Internal server error'), { status: 500 });
  }
}
