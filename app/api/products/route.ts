import { NextRequest, NextResponse } from 'next/server';
import {
  createProductInDb,
  getAllProductsFromDb,
} from '@/lib/server/products-db';
import { isAdminAuthenticated } from '@/lib/server/auth';
import type { Product } from '@/lib/data';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const products = await getAllProductsFromDb();
    return NextResponse.json(
      { ok: true, products },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    );
  } catch (error) {
    console.error('GET /api/products error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to load products from MongoDB' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!isAdminAuthenticated(request)) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }
    const body = (await request.json()) as Partial<Product>;
    if (!body || !body.id || !body.slug || !body.name) {
      return NextResponse.json(
        { ok: false, error: 'Missing required product fields (id, slug, name)' },
        { status: 400 }
      );
    }

    const created = await createProductInDb(body as Product);
    return NextResponse.json({ ok: true, product: created }, { status: 201 });
  } catch (error) {
    console.error('POST /api/products error:', error);
    const message =
      error instanceof Error ? error.message : 'Failed to create product';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
