import { NextRequest, NextResponse } from 'next/server';
import {
  createComplaintInDb,
  getAllComplaintsFromDb,
  getComplaintsByEmailFromDb,
} from '@/lib/server/complaints-db';
import type { ClientComplaint } from '@/lib/data';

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
      const complaints = await getAllComplaintsFromDb();
      return NextResponse.json({ ok: true, complaints }, { headers: NO_CACHE });
    }

    if (email) {
      const complaints = await getComplaintsByEmailFromDb(email);
      return NextResponse.json({ ok: true, complaints }, { headers: NO_CACHE });
    }

    return NextResponse.json(
      { ok: true, complaints: [] },
      { headers: NO_CACHE }
    );
  } catch (error) {
    console.error('GET /api/complaints error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to load complaints' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<ClientComplaint>;
    if (!body?.id || !body?.clientEmail || !body?.subject || !body?.message) {
      return NextResponse.json(
        { ok: false, error: 'Missing required complaint fields' },
        { status: 400 }
      );
    }

    const created = await createComplaintInDb(body as ClientComplaint);
    return NextResponse.json(
      { ok: true, complaint: created },
      { status: 201, headers: NO_CACHE }
    );
  } catch (error) {
    console.error('POST /api/complaints error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to save complaint' },
      { status: 500 }
    );
  }
}
