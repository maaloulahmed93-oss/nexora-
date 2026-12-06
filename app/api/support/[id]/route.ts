import { NextRequest, NextResponse } from 'next/server';
import {
  deleteSupportMessageInDb,
  markSupportMessageReadInDb,
} from '@/lib/server/support-db';

export const dynamic = 'force-dynamic';

export async function PATCH(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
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
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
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
