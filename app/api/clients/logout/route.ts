import { NextResponse } from 'next/server';
import { clearClientSessionCookie } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

export async function POST() {
  const res = NextResponse.json(
    { ok: true },
    { headers: { 'Cache-Control': 'no-store' } }
  );
  clearClientSessionCookie(res);
  return res;
}
