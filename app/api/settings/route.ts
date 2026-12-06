import { NextRequest, NextResponse } from 'next/server';
import {
  getSiteSettingsFromDb,
  resetSiteSettingsInDb,
  updateSiteSettingsInDb,
  type SiteSettingsPayload,
} from '@/lib/server/settings-db';
import { isAdminAuthenticated } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const settings = await getSiteSettingsFromDb();
    return NextResponse.json(
      { ok: true, settings },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    );
  } catch (error) {
    console.error('GET /api/settings error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to load site settings from MongoDB' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    if (!isAdminAuthenticated(request)) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }
    const updates = (await request.json()) as Partial<SiteSettingsPayload>;
    if (!updates || typeof updates !== 'object') {
      return NextResponse.json(
        { ok: false, error: 'Invalid settings payload' },
        { status: 400 }
      );
    }

    const settings = await updateSiteSettingsInDb(updates);
    return NextResponse.json({ ok: true, settings });
  } catch (error) {
    console.error('PATCH /api/settings error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to save site settings to MongoDB' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    if (!isAdminAuthenticated(request)) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }
    await resetSiteSettingsInDb();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/settings error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to reset site settings in MongoDB' },
      { status: 500 }
    );
  }
}
