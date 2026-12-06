import { NextRequest, NextResponse } from 'next/server';
import {
  deleteChatbotFaqInDb,
  updateChatbotFaqInDb,
} from '@/lib/server/chatbot-faq-db';
import { isAdminAuthenticated } from '@/lib/server/auth';
import type { ChatbotFaqItem } from '@/lib/chatbot-matcher';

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
    const updates = (await request.json()) as Partial<ChatbotFaqItem>;
    if (!id || !updates || typeof updates !== 'object') {
      return NextResponse.json(
        { ok: false, error: 'Invalid FAQ update payload' },
        { status: 400 }
      );
    }

    const updated = await updateChatbotFaqInDb(id, updates);
    if (!updated) {
      return NextResponse.json(
        { ok: false, error: 'FAQ not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, faq: updated });
  } catch (error) {
    console.error('PATCH /api/chat/faqs/[id] error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to update FAQ' },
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
    const deleted = await deleteChatbotFaqInDb(id);
    if (!deleted) {
      return NextResponse.json(
        { ok: false, error: 'FAQ not found' },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, deletedId: id });
  } catch (error) {
    console.error('DELETE /api/chat/faqs/[id] error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to delete FAQ' },
      { status: 500 }
    );
  }
}
