import { NextRequest, NextResponse } from 'next/server';
import {
  getAllClientsFromDb,
  getClientByEmailFromDb,
  upsertClientAccountInDb,
} from '@/lib/server/clients-db';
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
      const accounts = await getAllClientsFromDb();
      return NextResponse.json({ ok: true, accounts }, { headers: NO_CACHE });
    }

    if (email) {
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

    const account = await upsertClientAccountInDb({
      email: body.email.trim().toLowerCase(),
      name: body.name || 'Client',
      password: body.password || '',
      telegram: body.telegram || '',
      preferredNetwork: body.preferredNetwork || 'Binance Pay',
      createdAt: body.createdAt || new Date().toISOString().slice(0, 10),
      subscriptions: Array.isArray(body.subscriptions) ? body.subscriptions : [],
    });

    return NextResponse.json(
      { ok: true, account },
      { status: 201, headers: NO_CACHE }
    );
  } catch (error) {
    console.error('POST /api/clients error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to save client account' },
      { status: 500 }
    );
  }
}
