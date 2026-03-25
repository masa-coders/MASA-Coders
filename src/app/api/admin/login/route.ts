import { NextRequest, NextResponse } from 'next/server';
import { createToken, setAuthCookie } from '@/lib/auth';
import { errorResponse, successResponse } from '@/lib/utils';
import { checkRateLimit } from '@/lib/rate-limit';
import { clearLoginFailures, getLoginKey, isLoginLocked, registerLoginFailure } from '@/lib/login-security';
import bcrypt from 'bcryptjs';

export const dynamic = 'force-dynamic';

const credentials = [
  {
    username: process.env.ADMIN_USERNAME || 'admin',
    password: process.env.ADMIN_PASSWORD || 'password',
    passwordHash: process.env.ADMIN_PASSWORD_HASH || '',
    role: 'admin' as const,
  },
  {
    username: process.env.SALES_USERNAME || 'sales',
    password: process.env.SALES_PASSWORD || 'sales123',
    passwordHash: process.env.SALES_PASSWORD_HASH || '',
    role: 'sales' as const,
  },
  {
    username: process.env.VIEWER_USERNAME || 'viewer',
    password: process.env.VIEWER_PASSWORD || 'viewer123',
    passwordHash: process.env.VIEWER_PASSWORD_HASH || '',
    role: 'viewer' as const,
  },
];

const verifyPassword = async (provided: string, plain: string, hash: string) => {
  if (hash) {
    return bcrypt.compare(provided, hash);
  }
  return provided === plain;
};

export async function POST(request: NextRequest) {
  try {
    const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
    const rate = await checkRateLimit(`admin-login:${ip}`, 10, 60000);
    if (!rate.allowed) {
      return NextResponse.json(
        errorResponse('Too many login attempts. Please try again shortly.'),
        { status: 429 }
      );
    }

    const body = await request.json();
  const { username, password, otp } = body;

    // Validate credentials
    if (!username || !password) {
      return NextResponse.json(
        errorResponse('Username and password are required'),
        { status: 400 }
      );
    }

    const loginKey = getLoginKey(ip, username);
    const lockState = isLoginLocked(loginKey);
    if (lockState.locked) {
      return NextResponse.json(
        errorResponse(`Account temporarily locked. Retry in ${Math.ceil(lockState.retryAfterMs / 1000)}s.`),
        { status: 423 }
      );
    }

    const matched = credentials.find(
      (entry) => entry.username === username
    );

    if (!matched || !(await verifyPassword(password, matched.password, matched.passwordHash))) {
      registerLoginFailure(loginKey);
      return NextResponse.json(
        errorResponse('Invalid credentials'),
        { status: 401 }
      );
    }

    if (matched.role === 'admin' && process.env.REQUIRE_ADMIN_2FA === 'true') {
      const expectedOtp = process.env.ADMIN_2FA_CODE || '';
      if (!otp || otp !== expectedOtp) {
        registerLoginFailure(loginKey);
        return NextResponse.json(
          errorResponse('2FA verification failed'),
          { status: 401 }
        );
      }
    }

    clearLoginFailures(loginKey);

    // Create token
    const token = createToken(username, matched.role);

    // Set cookie
    await setAuthCookie(token);

    const response = NextResponse.json(
      successResponse({ role: matched.role }, 'Login successful'),
      { status: 200 }
    );

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      errorResponse('Internal server error'),
      { status: 500 }
    );
  }
}
