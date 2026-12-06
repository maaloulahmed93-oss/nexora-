import { NextRequest, NextResponse } from 'next/server';
import {
  createChatbotFaqInDb,
  getAllChatbotFaqsFromDb,
} from '@/lib/server/chatbot-faq-db';
import { isAdminAuthenticated } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

const NO_CACHE = {
  'Cache-Control': 'no-store, no-cache, must-revalidate',
};

export async function GET() {
  try {
    const faqs = await getAllChatbotFaqsFromDb();
    return NextResponse.json({ ok: true, faqs }, { headers: NO_CACHE });
  } catch (error) {
    console.error('GET /api/chat/faqs error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to load chatbot FAQs' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!isAdminAuthenticated(request)) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }
    const body = (await request.json()) as {
      id?: string;
      category?: string;
      question?: string;
      questionVariants?: string[];
      keywords?: string[];
      answer?: string;
      active?: boolean;
    };

    const question = body?.question?.trim();
    const answer = body?.answer?.trim();
    if (!question || !answer) {
      return NextResponse.json(
        { ok: false, error: 'Question and answer are required' },
        { status: 400 }
      );
    }

    const keywords = Array.isArray(body.keywords)
      ? body.keywords.map((k) => k.trim()).filter(Boolean)
      : [];
    const questionVariants = Array.isArray(body.questionVariants)
      ? body.questionVariants.map((v) => v.trim()).filter(Boolean)
      : [];

    const created = await createChatbotFaqInDb({
      id: body.id?.trim() || `faq-${Date.now().toString(36)}`,
      category: body.category?.trim() || 'Général',
      question,
      questionVariants,
      keywords: keywords.length > 0 ? keywords : [question],
      answer,
      active: body.active !== false,
    });

    return NextResponse.json(
      { ok: true, faq: created },
      { status: 201, headers: NO_CACHE }
    );
  } catch (error) {
    console.error('POST /api/chat/faqs error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to create FAQ' },
      { status: 500 }
    );
  }
}
