import { NextRequest, NextResponse } from 'next/server';
import { clearAuthCookie } from '@/lib/auth';
import { successResponse } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function POST(_request: NextRequest) {
  try {
    await clearAuthCookie();

    return NextResponse.json(
      successResponse({}, 'Logged out successfully'),
      { status: 200 }
    );
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { success: false, message: 'Logout failed' },
      { status: 500 }
    );
  }
}
