import { NextRequest, NextResponse } from 'next/server';
import {
  appendAdminReplyInDb,
  deleteChatbotThreadInDb,
  markVisitorChatReadInDb,
  updateChatbotThreadStatusInDb,
} from '@/lib/server/chat-db';
import type { ChatbotMessage, ChatbotThreadStatus } from '@/lib/data';
import { isAdminAuthenticated } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ threadId: string }> }
) {
  try {
    const { threadId } = await context.params;
    const body = (await request.json()) as {
      action?: 'reply' | 'status' | 'mark_visitor_read';
      nowStamp?: string;
      message?: ChatbotMessage;
      status?: ChatbotThreadStatus;
    };

    if (!threadId || !body?.action) {
      return NextResponse.json(
        { ok: false, error: 'Invalid chat update payload' },
        { status: 400 }
      );
    }

    if (body.action === 'reply') {
      if (!isAdminAuthenticated(request)) {
        return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
      }
      if (!body.message?.id || !body.message?.text) {
        return NextResponse.json(
          { ok: false, error: 'Missing reply message' },
          { status: 400 }
        );
      }
      const updated = await appendAdminReplyInDb({
        threadId,
        nowStamp: body.nowStamp || new Date().toISOString(),
        message: body.message,
      });
      if (!updated) {
        return NextResponse.json(
          { ok: false, error: 'Conversation not found' },
          { status: 404 }
        );
      }
      return NextResponse.json({ ok: true, thread: updated });
    }

    if (body.action === 'mark_visitor_read') {
      await markVisitorChatReadInDb(threadId);
      return NextResponse.json({ ok: true });
    }

    if (body.action === 'status' && body.status) {
      if (!isAdminAuthenticated(request)) {
        return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
      }
      const updated = await updateChatbotThreadStatusInDb(
        threadId,
        body.status
      );
      if (!updated) {
        return NextResponse.json(
          { ok: false, error: 'Conversation not found' },
          { status: 404 }
        );
      }
      return NextResponse.json({ ok: true, thread: updated });
    }

    return NextResponse.json(
      { ok: false, error: 'Unsupported action' },
      { status: 400 }
    );
  } catch (error) {
    console.error('PATCH /api/chat/[threadId] error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to update chat thread' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ threadId: string }> }
) {
  try {
    if (!isAdminAuthenticated(request)) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }
    const { threadId } = await context.params;
    const deleted = await deleteChatbotThreadInDb(threadId);
    if (!deleted) {
      return NextResponse.json(
        { ok: false, error: 'Conversation not found' },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, deletedId: threadId });
  } catch (error) {
    console.error('DELETE /api/chat/[threadId] error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to delete chat thread' },
      { status: 500 }
    );
  }
}
