import { NextResponse } from 'next/server';
import { clearClientAuthCookie } from '@/lib/client-auth';
import { successResponse } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function POST() {
  await clearClientAuthCookie();
  return NextResponse.json(successResponse({}, 'Logged out successfully'), { status: 200 });
}
