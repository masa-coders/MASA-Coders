import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { checkRateLimit } from '@/lib/rate-limit';
import { supabaseAdmin } from '@/lib/supabase';
import { errorResponse, sanitizeString, successResponse, validateEmail } from '@/lib/utils';
import { createClientToken, setClientAuthCookie } from '@/lib/client-auth';

export const dynamic = 'force-dynamic';

const getDemoProfileFromEmail = (email: string) => {
  const inferredName = email.split('@')[0].replace(/[._-]+/g, ' ').trim() || 'Demo User';
  const fullName = inferredName
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

  return {
    id: `demo-${email}`,
    email,
    fullName,
  };
};

export async function POST(request: NextRequest) {
  try {
    const forwardedIp = request.headers.get('x-forwarded-for') || 'unknown';
    const ip = forwardedIp.split(',')[0].trim();

    const rate = await checkRateLimit(`account-login:${ip}`, 12, 60000);
    if (!rate.allowed) {
      return NextResponse.json(errorResponse('Too many login attempts. Please try again shortly.'), { status: 429 });
    }

    const body = await request.json();
    const email = sanitizeString(String(body.email || '')).toLowerCase();
    const password = String(body.password || '');

    if (!validateEmail(email) || !password) {
      return NextResponse.json(errorResponse('Email and password are required.'), { status: 400 });
    }

    const admin = supabaseAdmin();
    const { data: user, error } = await admin
      .from('client_users')
      .select('id, full_name, email, password_hash')
      .eq('email', email)
      .maybeSingle();

    if (error) {
      if (process.env.NODE_ENV !== 'production') {
        const demoProfile = getDemoProfileFromEmail(email);
        const token = createClientToken({
          userId: demoProfile.id,
          email: demoProfile.email,
          fullName: demoProfile.fullName,
        });

        await setClientAuthCookie(token);

        return NextResponse.json(
          successResponse({ user: { ...demoProfile, demoMode: true } }, 'Login successful (demo mode)'),
          { status: 200 }
        );
      }

      return NextResponse.json(errorResponse('Invalid email or password.'), { status: 401 });
    }

    if (!user) {
      if (process.env.NODE_ENV !== 'production') {
        const demoProfile = getDemoProfileFromEmail(email);
        const token = createClientToken({
          userId: demoProfile.id,
          email: demoProfile.email,
          fullName: demoProfile.fullName,
        });

        await setClientAuthCookie(token);

        return NextResponse.json(
          successResponse({ user: { ...demoProfile, demoMode: true } }, 'Login successful (demo mode)'),
          { status: 200 }
        );
      }

      return NextResponse.json(errorResponse('Invalid email or password.'), { status: 401 });
    }

    const passwordOk = await bcrypt.compare(password, String(user.password_hash || ''));
    if (!passwordOk) {
      return NextResponse.json(errorResponse('Invalid email or password.'), { status: 401 });
    }

    await admin
      .from('client_users')
      .update({ updated_at: new Date().toISOString(), last_login_at: new Date().toISOString() })
      .eq('id', user.id);

    const token = createClientToken({
      userId: user.id,
      email: user.email,
      fullName: user.full_name,
    });

    await setClientAuthCookie(token);

    return NextResponse.json(
      successResponse({ user: { id: user.id, email: user.email, fullName: user.full_name } }, 'Login successful'),
      { status: 200 }
    );
  } catch {
    return NextResponse.json(errorResponse('Internal server error'), { status: 500 });
  }
}
