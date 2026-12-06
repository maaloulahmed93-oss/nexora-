import { NextRequest, NextResponse } from 'next/server';
import {
  getSeoConfigFromDb,
  updateSeoConfigInDb,
  type SeoConfigPayload,
} from '@/lib/server/seo-db';
import { isAdminAuthenticated } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

const NO_CACHE = {
  'Cache-Control': 'no-store, no-cache, must-revalidate',
};

export async function GET() {
  try {
    const config = await getSeoConfigFromDb();
    return NextResponse.json({ ok: true, config }, { headers: NO_CACHE });
  } catch (error) {
    console.error('GET /api/seo error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to load SEO config' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    if (!isAdminAuthenticated(request)) {
      return NextResponse.json(
        { ok: false, error: 'Unauthorized' },
        { status: 401, headers: NO_CACHE }
      );
    }
    const body = (await request.json()) as Partial<SeoConfigPayload>;
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { ok: false, error: 'Invalid SEO payload' },
        { status: 400 }
      );
    }
    const config = await updateSeoConfigInDb(body);
    return NextResponse.json({ ok: true, config }, { headers: NO_CACHE });
  } catch (error) {
    console.error('PATCH /api/seo error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to save SEO config' },
      { status: 500 }
    );
  }
}
