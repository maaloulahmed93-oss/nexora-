import { NextRequest, NextResponse } from 'next/server';
import {
  createSupportMessageInDb,
  getAllSupportMessagesFromDb,
  type SupportMessageRecord,
} from '@/lib/server/support-db';
import { isAdminAuthenticated } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    if (!isAdminAuthenticated(request)) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }
    const messages = await getAllSupportMessagesFromDb();
    return NextResponse.json({ ok: true, messages });
  } catch (error) {
    console.error('GET /api/support error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to load support messages' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<SupportMessageRecord>;
    if (!body?.id || !body?.name || !body?.email || !body?.message) {
      return NextResponse.json(
        { ok: false, error: 'Missing required support message fields' },
        { status: 400 }
      );
    }

    const created = await createSupportMessageInDb({
      id: body.id,
      name: body.name,
      email: body.email,
      message: body.message,
      createdAt: body.createdAt || new Date().toISOString(),
      status: body.status === 'Traité' ? 'Traité' : 'Nouveau',
    });

    return NextResponse.json({ ok: true, message: created }, { status: 201 });
  } catch (error) {
    console.error('POST /api/support error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to save support message' },
      { status: 500 }
    );
  }
}
