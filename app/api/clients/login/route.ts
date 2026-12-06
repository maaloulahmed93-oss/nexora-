import { NextRequest, NextResponse } from 'next/server';
import {
  getClientAuthRecordFromDb,
  upgradeClientPasswordHashInDb,
} from '@/lib/server/clients-db';
import { setClientSessionCookie, verifyPassword } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };
    const email = body?.email?.trim().toLowerCase();
    const password = body?.password ?? '';

    if (!email) {
      return NextResponse.json(
        { ok: false, code: 'NOT_FOUND', error: 'Email required' },
        { status: 400 }
      );
    }

    const record = await getClientAuthRecordFromDb(email);
    if (!record) {
      return NextResponse.json(
        { ok: false, code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    if (!verifyPassword(password, record.passwordHash)) {
      return NextResponse.json(
        { ok: false, code: 'WRONG_PASSWORD' },
        { status: 401 }
      );
    }

    if (record.passwordHash && !record.passwordHash.startsWith('scrypt$')) {
      void upgradeClientPasswordHashInDb(email, password).catch(() => undefined);
    }

    const res = NextResponse.json(
      { ok: true, account: record.account },
      { headers: { 'Cache-Control': 'no-store' } }
    );
    setClientSessionCookie(res, email);
    return res;
  } catch (error) {
    console.error('POST /api/clients/login error:', error);
    return NextResponse.json(
      { ok: false, error: 'Login failed' },
      { status: 500 }
    );
  }
}
