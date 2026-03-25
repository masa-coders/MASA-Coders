import { NextResponse } from 'next/server';
import { verifyClientAuth } from '@/lib/client-auth';
import { errorResponse, successResponse } from '@/lib/utils';
import { supabaseAdmin } from '@/lib/supabase';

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
        successResponse({
          user: {
            id: auth.userId,
            email: auth.email,
            fullName: auth.fullName,
            emailVerified: false,
            createdAt: null,
            lastLoginAt: null,
            demoMode: true,
          },
        }),
        { status: 200 }
      );
    }

    return NextResponse.json(errorResponse('User not found'), { status: 404 });
  }

  return NextResponse.json(
    successResponse({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        emailVerified: Boolean(user.email_verified),
        createdAt: user.created_at,
        lastLoginAt: user.last_login_at,
      },
    }),
    { status: 200 }
  );
}
