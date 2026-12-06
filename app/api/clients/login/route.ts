import { NextRequest, NextResponse } from 'next/server';
import { getClientByEmailFromDb } from '@/lib/server/clients-db';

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

    const account = await getClientByEmailFromDb(email);
    if (!account) {
      return NextResponse.json(
        { ok: false, code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    if (account.password !== password) {
      return NextResponse.json(
        { ok: false, code: 'WRONG_PASSWORD' },
        { status: 401 }
      );
    }

    return NextResponse.json({ ok: true, account });
  } catch (error) {
    console.error('POST /api/clients/login error:', error);
    return NextResponse.json(
      { ok: false, error: 'Login failed' },
      { status: 500 }
    );
  }
}
