import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  return NextResponse.json(
    { ok: true, authenticated: isAdminAuthenticated(request) },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
