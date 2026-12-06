import { NextRequest, NextResponse } from 'next/server';
import {
  deleteSupportMessageInDb,
  markSupportMessageReadInDb,
} from '@/lib/server/support-db';
import { isAdminAuthenticated } from '@/lib/server/auth';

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
    const updated = await markSupportMessageReadInDb(id);
    if (!updated) {
      return NextResponse.json(
        { ok: false, error: 'Support message not found' },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, message: updated });
  } catch (error) {
    console.error('PATCH /api/support/[id] error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to update support message' },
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
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await context.params;
    const deleted = await deleteSupportMessageInDb(id);
    if (!deleted) {
      return NextResponse.json(
        { ok: false, error: 'Support message not found' },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, deletedId: id });
  } catch (error) {
    console.error('DELETE /api/support/[id] error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to delete support message' },
      { status: 500 }
    );
  }
}
