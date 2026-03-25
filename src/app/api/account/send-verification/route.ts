import { randomBytes } from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { NextResponse } from 'next/server';
import { verifyClientAuth } from '@/lib/client-auth';
import { supabaseAdmin } from '@/lib/supabase';
import { canSendEmail, sendVerificationEmail } from '@/lib/email';
import { errorResponse, successResponse } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    if (!canSendEmail()) {
      return NextResponse.json(errorResponse('Email service is not configured. Please contact support.'), { status: 503 });
    }

    const auth = await verifyClientAuth();
    if (!auth) {
      return NextResponse.json(errorResponse('Unauthorized'), { status: 401 });
    }

    const admin = supabaseAdmin();
    const { data: user } = await admin
      .from('client_users')
      .select('id, email_verified')
      .eq('id', auth.userId)
      .maybeSingle();

    if (!user) {
      return NextResponse.json(errorResponse('User not found'), { status: 404 });
    }

    if (user.email_verified) {
      return NextResponse.json(successResponse({}, 'Email is already verified.'), { status: 200 });
    }

    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    await admin
      .from('client_account_tokens')
      .update({ used_at: new Date().toISOString() })
      .eq('user_id', user.id)
      .eq('token_type', 'verify_email')
      .is('used_at', null);

    const { error } = await admin
      .from('client_account_tokens')
      .insert({
        id: uuidv4(),
        user_id: user.id,
        token,
        token_type: 'verify_email',
        expires_at: expiresAt,
        created_at: new Date().toISOString(),
      });

    if (error) {
      return NextResponse.json(errorResponse('Failed to generate verification link'), { status: 500 });
    }

    const verifyPath = `/account/verify?token=${encodeURIComponent(token)}`;
    const verifyUrl = new URL(verifyPath, new URL(request.url).origin).toString();

    await sendVerificationEmail(auth.email, verifyUrl);

    return NextResponse.json(
      successResponse(
        process.env.NODE_ENV === 'production'
          ? {}
          : { verifyPath, verifyToken: token },
        'Verification link sent.'
      ),
      { status: 200 }
    );
  } catch {
    return NextResponse.json(errorResponse('Unable to send verification email right now.'), { status: 502 });
  }
}
