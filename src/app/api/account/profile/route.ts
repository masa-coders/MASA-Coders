import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { verifyClientAuth } from '@/lib/client-auth';
import { supabaseAdmin } from '@/lib/supabase';
import { errorResponse, sanitizeString, successResponse, validateName } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await verifyClientAuth();
  if (!auth) {
    return NextResponse.json(errorResponse('Unauthorized'), { status: 401 });
  }

  const admin = supabaseAdmin();
  const { data: user, error } = await admin
    .from('client_users')
    .select('id, full_name, email, email_verified, created_at, last_login_at')
    .eq('id', auth.userId)
    .maybeSingle();

  if (error || !user) {
    if (process.env.NODE_ENV !== 'production') {
      return NextResponse.json(
        successResponse(
          {
            user: {
              id: auth.userId,
              full_name: auth.fullName,
              email: auth.email,
              email_verified: false,
              created_at: null,
              last_login_at: null,
              demo_mode: true,
            },
          },
          'Profile fetched (demo mode)'
        ),
        { status: 200 }
      );
    }

    return NextResponse.json(errorResponse('User not found'), { status: 404 });
  }

  return NextResponse.json(successResponse({ user }, 'Profile fetched'), { status: 200 });
}

export async function PATCH(request: NextRequest) {
  const auth = await verifyClientAuth();
  if (!auth) {
    return NextResponse.json(errorResponse('Unauthorized'), { status: 401 });
  }

  const body = await request.json();
  const fullName = body.fullName ? sanitizeString(String(body.fullName)) : undefined;
  const currentPassword = body.currentPassword ? String(body.currentPassword) : '';
  const newPassword = body.newPassword ? String(body.newPassword) : '';

  if (!fullName && !newPassword) {
    return NextResponse.json(errorResponse('No updates provided'), { status: 400 });
  }

  if (fullName && !validateName(fullName)) {
    return NextResponse.json(errorResponse('Full name must be 2-50 characters.'), { status: 400 });
  }

  const admin = supabaseAdmin();
  const { data: existingUser, error: existingError } = await admin
    .from('client_users')
    .select('id, password_hash')
    .eq('id', auth.userId)
    .maybeSingle();

  if (existingError || !existingUser) {
    if (process.env.NODE_ENV !== 'production') {
      return NextResponse.json(successResponse({}, 'Profile updated successfully (demo mode)'), { status: 200 });
    }

    return NextResponse.json(errorResponse('User not found'), { status: 404 });
  }

  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (fullName) {
    updates.full_name = fullName;
  }

  if (newPassword) {
    if (newPassword.length < 8 || newPassword.length > 128) {
      return NextResponse.json(errorResponse('New password must be 8-128 characters.'), { status: 400 });
    }

    if (!currentPassword) {
      return NextResponse.json(errorResponse('Current password is required to set a new password.'), { status: 400 });
    }

    const currentOk = await bcrypt.compare(currentPassword, String(existingUser.password_hash || ''));
    if (!currentOk) {
      return NextResponse.json(errorResponse('Current password is incorrect.'), { status: 401 });
    }

    updates.password_hash = await bcrypt.hash(newPassword, 12);
  }

  const { error } = await admin.from('client_users').update(updates).eq('id', auth.userId);

  if (error) {
    return NextResponse.json(errorResponse('Failed to update profile'), { status: 500 });
  }

  return NextResponse.json(successResponse({}, 'Profile updated successfully'), { status: 200 });
}
