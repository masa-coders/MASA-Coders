import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { checkRateLimit } from '@/lib/rate-limit';
import { supabaseAdmin } from '@/lib/supabase';
import { errorResponse, sanitizeString, successResponse, validateEmail, validateName } from '@/lib/utils';
import { createClientToken, setClientAuthCookie } from '@/lib/client-auth';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const forwardedIp = request.headers.get('x-forwarded-for') || 'unknown';
    const ip = forwardedIp.split(',')[0].trim();

    const rate = await checkRateLimit(`account-register:${ip}`, 8, 60000);
    if (!rate.allowed) {
      return NextResponse.json(errorResponse('Too many requests. Please try again later.'), { status: 429 });
    }

    const body = await request.json();
    const fullName = sanitizeString(String(body.fullName || ''));
    const email = sanitizeString(String(body.email || '')).toLowerCase();
    const password = String(body.password || '');

    if (!validateName(fullName)) {
      return NextResponse.json(errorResponse('Full name must be 2-50 characters.'), { status: 400 });
    }

    if (!validateEmail(email)) {
      return NextResponse.json(errorResponse('Invalid email address.'), { status: 400 });
    }

    if (password.length < 8 || password.length > 128) {
      return NextResponse.json(errorResponse('Password must be between 8 and 128 characters.'), { status: 400 });
    }

    const admin = supabaseAdmin();

    const { data: existingUser } = await admin
      .from('client_users')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (existingUser) {
      return NextResponse.json(errorResponse('An account with this email already exists.'), { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const userId = uuidv4();
    const now = new Date().toISOString();

    const { error } = await admin
      .from('client_users')
      .insert({
        id: userId,
        full_name: fullName,
        email,
        password_hash: passwordHash,
        email_verified: false,
        created_at: now,
        updated_at: now,
        last_login_at: now,
      });

    if (error) {
      if (process.env.NODE_ENV !== 'production') {
        const token = createClientToken({ userId, email, fullName });
        await setClientAuthCookie(token);
        return NextResponse.json(
          successResponse(
            { user: { id: userId, email, fullName }, demoMode: true },
            'Account created in demo mode (database unavailable).'
          ),
          { status: 201 }
        );
      }

      return NextResponse.json(errorResponse('Failed to create account. Please try again.'), { status: 500 });
    }

    const token = createClientToken({ userId, email, fullName });
    await setClientAuthCookie(token);

    return NextResponse.json(
      successResponse({ user: { id: userId, email, fullName } }, 'Account created successfully'),
      { status: 201 }
    );
  } catch {
    return NextResponse.json(errorResponse('Internal server error'), { status: 500 });
  }
}
