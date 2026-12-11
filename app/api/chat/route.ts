import { NextRequest, NextResponse } from 'next/server';
import {
  appendAdminReplyInDb,
  appendVisitorMessageInDb,
  getAllChatbotThreadsFromDb,
  getChatbotThreadByIdFromDb,
} from '@/lib/server/chat-db';
import { getAllChatbotFaqsFromDb } from '@/lib/server/chatbot-faq-db';
import { getSiteSettingsFromDb } from '@/lib/server/settings-db';
import {
  findBestChatbotFaqMatch,
} from '@/lib/chatbot-matcher';
import {
  detectVisitorLanguage,
  translateFaqAnswer,
  translateTextGoogle,
} from '@/lib/server/chat-translate';
import { normalizeTelegramHref, type ChatbotMessage } from '@/lib/data';
import { isAdminAuthenticated } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate',
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get('scope');
    const threadId = searchParams.get('threadId')?.trim();

    if (scope === 'all') {
      if (!isAdminAuthenticated(request)) {
        return NextResponse.json(
          { ok: false, error: 'Unauthorized' },
          { status: 401, headers: NO_CACHE_HEADERS }
        );
      }
      const threads = await getAllChatbotThreadsFromDb();
      return NextResponse.json(
        { ok: true, threads },
        { headers: NO_CACHE_HEADERS }
      );
    }

    if (threadId) {
      // Strict visitor isolation: return ONLY this visitor's thread
      const thread = await getChatbotThreadByIdFromDb(threadId);
      return NextResponse.json(
        { ok: true, threads: thread ? [thread] : [] },
        { headers: NO_CACHE_HEADERS }
      );
    }

    return NextResponse.json(
      { ok: true, threads: [] },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('GET /api/chat error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to load chat threads' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      threadId?: string;
      visitorName?: string;
      visitorContact?: string;
      visitorLang?: string;
      nowStamp?: string;
      message?: ChatbotMessage;
    };

    console.log('📨 Incoming visitor message:', {
      threadId: body.threadId,
      message: body.message?.text,
      visitorName: body.visitorName,
    });

    if (
      !body?.threadId ||
      !body?.message ||
      !body.message.id ||
      !body.message.text
    ) {
      console.error('❌ Invalid payload:', body);
      return NextResponse.json(
        { ok: false, error: 'Invalid visitor message payload' },
        { status: 400 }
      );
    }

    let thread = await appendVisitorMessageInDb({
      threadId: body.threadId.trim(),
      visitorName: (body.visitorName || 'Visiteur').trim(),
      visitorContact: body.visitorContact?.trim() || undefined,
      nowStamp: body.nowStamp || new Date().toISOString(),
      message: body.message,
    });

    console.log('✅ Message saved to DB, thread:', thread?.id, 'messages count:', thread?.messages.length);

    // Smart multilingual auto-reply matching against Admin's MongoDB Knowledge Base
    try {
      const [faqs, siteSettings] = await Promise.all([
        getAllChatbotFaqsFromDb(),
        getSiteSettingsFromDb().catch(() => null),
      ]);

      let matched = findBestChatbotFaqMatch(body.message.text, faqs);
      if (!matched) {
        const { translated: frQuery } = await translateTextGoogle(
          body.message.text,
          'fr',
          'auto'
        );
        if (frQuery && frQuery !== body.message.text) {
          matched = findBestChatbotFaqMatch(frQuery, faqs);
        }
      }

      if (matched) {
        const targetLang = await detectVisitorLanguage(
          body.message.text,
          body.visitorLang
        );
        const brandName =
          (siteSettings?.siteName || 'Maxxstram').trim() || 'Maxxstram';
        const telegramUrl = normalizeTelegramHref(
          siteSettings?.telegramSupportInput
        );
        const autoText = await translateFaqAnswer(matched.answer, targetLang, {
          siteName: brandName,
          telegram: telegramUrl,
        });

        const autoReplyMsg: ChatbotMessage = {
          id: `cmsg-auto-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sender: 'admin',
          text: autoText,
          timestamp: body.message.timestamp,
        };
        console.log('🤖 Sending auto-reply:', autoText.substring(0, 50) + '...');
        const updatedWithReply = await appendAdminReplyInDb({
          threadId: body.threadId.trim(),
          nowStamp: body.nowStamp || new Date().toISOString(),
          message: autoReplyMsg,
        });
        if (updatedWithReply) {
          thread = updatedWithReply;
          console.log('✅ Auto-reply added, total messages:', thread.messages.length);
        }
      }
    } catch (error) {
      console.error('⚠️ Auto-reply failed:', error);
      // Never block visitor message if auto-reply lookup fails
    }

    console.log('📤 Returning thread to client, messages:', thread?.messages.length);
    return NextResponse.json(
      { ok: true, thread },
      { status: 201, headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('POST /api/chat error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to save visitor chat message' },
      { status: 500 }
    );
  }
}
