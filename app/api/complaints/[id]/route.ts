import { NextRequest, NextResponse } from 'next/server';
import {
  deleteComplaintInDb,
  updateComplaintInDb,
} from '@/lib/server/complaints-db';
import { isAdminAuthenticated } from '@/lib/server/auth';
import type { ComplaintStatus } from '@/lib/data';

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
    const body = (await request.json()) as {
      status?: ComplaintStatus;
      adminReply?: string;
      repliedAt?: string;
    };

    const updated = await updateComplaintInDb(id, body);
    if (!updated) {
      return NextResponse.json(
        { ok: false, error: 'Complaint not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, complaint: updated });
  } catch (error) {
    console.error('PATCH /api/complaints/[id] error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to update complaint' },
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
    const deleted = await deleteComplaintInDb(id);
    if (!deleted) {
      return NextResponse.json(
        { ok: false, error: 'Complaint not found' },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, deletedId: id });
  } catch (error) {
    console.error('DELETE /api/complaints/[id] error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to delete complaint' },
      { status: 500 }
    );
  }
}
