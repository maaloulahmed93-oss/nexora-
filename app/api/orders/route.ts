import { NextRequest, NextResponse } from 'next/server';
import {
  createOrderInDb,
  getAllOrdersFromDb,
  getOrderByIdFromDb,
  getOrdersByEmailFromDb,
} from '@/lib/server/orders-db';
import type { DemoOrder } from '@/lib/data';

export const dynamic = 'force-dynamic';

const NO_CACHE = {
  'Cache-Control': 'no-store, no-cache, must-revalidate',
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get('scope');
    const orderId = searchParams.get('orderId')?.trim();
    const email = searchParams.get('email')?.trim();

    if (scope === 'all') {
      const orders = await getAllOrdersFromDb();
      return NextResponse.json({ ok: true, orders }, { headers: NO_CACHE });
    }

    if (orderId) {
      const order = await getOrderByIdFromDb(orderId);
      return NextResponse.json(
        { ok: true, orders: order ? [order] : [] },
        { headers: NO_CACHE }
      );
    }

    if (email) {
      const orders = await getOrdersByEmailFromDb(email);
      return NextResponse.json({ ok: true, orders }, { headers: NO_CACHE });
    }

    return NextResponse.json({ ok: true, orders: [] }, { headers: NO_CACHE });
  } catch (error) {
    console.error('GET /api/orders error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to load orders' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<DemoOrder>;
    if (!body?.id || !body?.itemsSummary) {
      return NextResponse.json(
        { ok: false, error: 'Missing required order fields' },
        { status: 400 }
      );
    }

    const created = await createOrderInDb(body as DemoOrder);
    return NextResponse.json(
      { ok: true, order: created },
      { status: 201, headers: NO_CACHE }
    );
  } catch (error) {
    console.error('POST /api/orders error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to create order' },
      { status: 500 }
    );
  }
}
