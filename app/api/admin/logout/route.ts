import { NextResponse } from 'next/server';
import { clearAdminSessionCookie } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

export async function POST() {
  const res = NextResponse.json(
    { ok: true },
    { headers: { 'Cache-Control': 'no-store' } }
  );
  clearAdminSessionCookie(res);
  return res;
}
