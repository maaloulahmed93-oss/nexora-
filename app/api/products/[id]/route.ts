import { NextRequest, NextResponse } from 'next/server';
import {
  deleteProductInDb,
  updateProductInDb,
} from '@/lib/server/products-db';
import { isAdminAuthenticated } from '@/lib/server/auth';
import type { Product } from '@/lib/data';

export const dynamic = 'force-dynamic';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!isAdminAuthenticated(request)) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await context.params;
    const updates = (await request.json()) as Partial<Product>;
    if (!id || !updates || typeof updates !== 'object') {
      return NextResponse.json(
        { ok: false, error: 'Invalid product update payload' },
        { status: 400 }
      );
    }

    const updated = await updateProductInDb(id, updates);
    if (!updated) {
      return NextResponse.json(
        { ok: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, product: updated });
  } catch (error) {
    console.error('PATCH /api/products/[id] error:', error);
    const message =
      error instanceof Error ? error.message : 'Failed to update product';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!isAdminAuthenticated(request)) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await context.params;
    if (!id) {
      return NextResponse.json(
        { ok: false, error: 'Missing product id' },
        { status: 400 }
      );
    }

    const deleted = await deleteProductInDb(id);
    if (!deleted) {
      return NextResponse.json(
        { ok: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, deletedId: id });
  } catch (error) {
    console.error('DELETE /api/products/[id] error:', error);
    const message =
      error instanceof Error ? error.message : 'Failed to delete product';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
