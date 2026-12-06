import { NextRequest, NextResponse } from 'next/server';
import {
  getAllClientsFromDb,
  getClientByEmailFromDb,
  upsertClientAccountInDb,
} from '@/lib/server/clients-db';
import {
  isAdminAuthenticated,
  isAdminOrMatchingClient,
  setClientSessionCookie,
} from '@/lib/server/auth';
import type { ClientAccount } from '@/lib/data';

export const dynamic = 'force-dynamic';

const NO_CACHE = {
  'Cache-Control': 'no-store, no-cache, must-revalidate',
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get('scope');
    const email = searchParams.get('email')?.trim();

    if (scope === 'all') {
      if (!isAdminAuthenticated(request)) {
        return NextResponse.json(
          { ok: false, error: 'Unauthorized' },
          { status: 401, headers: NO_CACHE }
        );
      }
      const accounts = await getAllClientsFromDb();
      return NextResponse.json({ ok: true, accounts }, { headers: NO_CACHE });
    }

    if (email) {
      if (!isAdminOrMatchingClient(request, email)) {
        return NextResponse.json(
          { ok: false, error: 'Unauthorized' },
          { status: 401, headers: NO_CACHE }
        );
      }
      const account = await getClientByEmailFromDb(email);
      return NextResponse.json(
        { ok: true, accounts: account ? [account] : [] },
        { headers: NO_CACHE }
      );
    }

    return NextResponse.json({ ok: true, accounts: [] }, { headers: NO_CACHE });
  } catch (error) {
    console.error('GET /api/clients error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to load client accounts' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<ClientAccount>;
    if (!body?.email) {
      return NextResponse.json(
        { ok: false, error: 'Missing client email' },
        { status: 400 }
      );
    }

    const cleanEmail = body.email.trim().toLowerCase();
    const existing = await getClientByEmailFromDb(cleanEmail);
    if (existing && !isAdminOrMatchingClient(request, cleanEmail)) {
      return NextResponse.json(
        { ok: false, error: 'Unauthorized' },
        { status: 401, headers: NO_CACHE }
      );
    }

    const account = await upsertClientAccountInDb({
      email: cleanEmail,
      name: body.name || 'Client',
      password: body.password || '',
      telegram: body.telegram || '',
      preferredNetwork: body.preferredNetwork || 'Binance Pay',
      createdAt: body.createdAt || new Date().toISOString().slice(0, 10),
      subscriptions: Array.isArray(body.subscriptions) ? body.subscriptions : [],
    });

    const res = NextResponse.json(
      { ok: true, account },
      { status: 201, headers: NO_CACHE }
    );
    if (!isAdminAuthenticated(request)) {
      setClientSessionCookie(res, cleanEmail);
    }
    return res;
  } catch (error) {
    console.error('POST /api/clients error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to save client account' },
      { status: 500 }
    );
  }
}
