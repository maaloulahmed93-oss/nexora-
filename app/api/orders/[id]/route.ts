import { NextRequest, NextResponse } from 'next/server';
import {
  deleteOrderInDb,
  getOrderByIdFromDb,
  updateOrderInDb,
} from '@/lib/server/orders-db';
import {
  isAdminAuthenticated,
  isAdminOrMatchingClient,
} from '@/lib/server/auth';
import type { DemoOrder, OrderChatMessage } from '@/lib/data';

export const dynamic = 'force-dynamic';

const NO_CACHE = {
  'Cache-Control': 'no-store, no-cache, must-revalidate',
};

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const order = await getOrderByIdFromDb(id);
    if (!order) {
      return NextResponse.json(
        { ok: false, error: 'Order not found' },
        { status: 404 }
      );
    }
    if (!isAdminOrMatchingClient(request, order.customerEmail)) {
      return NextResponse.json(
        { ok: false, error: 'Unauthorized' },
        { status: 401, headers: NO_CACHE }
      );
    }
    return NextResponse.json({ ok: true, order }, { headers: NO_CACHE });
  } catch (error) {
    console.error('GET /api/orders/[id] error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to load order' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const existing = await getOrderByIdFromDb(id);
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    const body = (await request.json()) as {
      updates?: Partial<DemoOrder>;
      pushMessages?: OrderChatMessage[];
    };

    const isAdminAction =
      body?.updates?.status !== undefined ||
      body?.updates?.chatUnlocked !== undefined ||
      body?.updates?.deliveryNote !== undefined ||
      (Array.isArray(body?.pushMessages) &&
        body.pushMessages.some((m) => m.sender === 'owner'));

    if (isAdminAction) {
      if (!isAdminAuthenticated(request)) {
        return NextResponse.json(
          { ok: false, error: 'Unauthorized' },
          { status: 401, headers: NO_CACHE }
        );
      }
    } else if (!isAdminOrMatchingClient(request, existing.customerEmail)) {
      return NextResponse.json(
        { ok: false, error: 'Unauthorized' },
        { status: 401, headers: NO_CACHE }
      );
    }

    const updated = await updateOrderInDb(
      id,
      body?.updates ?? {},
      body?.pushMessages
    );
    if (!updated) {
      return NextResponse.json(
        { ok: false, error: 'Order not found' },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, order: updated }, { headers: NO_CACHE });
  } catch (error) {
    console.error('PATCH /api/orders/[id] error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to update order' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!isAdminAuthenticated(request)) {
      return NextResponse.json(
        { ok: false, error: 'Unauthorized' },
        { status: 401, headers: NO_CACHE }
      );
    }
    const { id } = await context.params;
    const deleted = await deleteOrderInDb(id);
    if (!deleted) {
      return NextResponse.json(
        { ok: false, error: 'Order not found' },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, deletedId: id }, { headers: NO_CACHE });
  } catch (error) {
    console.error('DELETE /api/orders/[id] error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to delete order' },
      { status: 500 }
    );
  }
}
