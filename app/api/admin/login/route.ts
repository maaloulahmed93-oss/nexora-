import { NextRequest, NextResponse } from 'next/server';
import {
  setAdminSessionCookie,
  verifyAdminCredentials,
} from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => null)) as {
      id?: string;
      password?: string;
    } | null;

    const id = body?.id ?? '';
    const password = body?.password ?? '';

    if (!verifyAdminCredentials(id, password)) {
      return NextResponse.json(
        { ok: false, error: 'Identifiants administrateur invalides.' },
        { status: 401, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const res = NextResponse.json(
      { ok: true },
      { headers: { 'Cache-Control': 'no-store' } }
    );
    setAdminSessionCookie(res);
    return res;
  } catch (err) {
    console.error('[POST /api/admin/login]', err);
    return NextResponse.json(
      { ok: false, error: 'Erreur serveur.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
