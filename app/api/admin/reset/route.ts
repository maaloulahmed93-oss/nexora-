import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { isAdminAuthenticated } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

const TEST_DATA_COLLECTIONS = [
  { key: 'orders', name: 'orders' },
  { key: 'clientAccounts', name: 'client_accounts' },
  { key: 'complaints', name: 'complaints' },
  { key: 'chatbotThreads', name: 'chatbot_threads' },
  { key: 'supportMessages', name: 'support_messages' },
  { key: 'analyticsDays', name: 'analytics_days' },
  { key: 'analyticsRecent', name: 'analytics_recent' },
] as const;

export async function POST(req: NextRequest) {
  try {
    if (!isAdminAuthenticated(req)) {
      return NextResponse.json(
        { ok: false, error: 'Accès administrateur requis.' },
        { status: 401, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const body = (await req.json().catch(() => null)) as {
      confirm?: string;
    } | null;

    if (!body || body.confirm !== 'RESET') {
      return NextResponse.json(
        { ok: false, error: 'Confirmation RESET requise.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const db = await getDb();

    const results = await Promise.all(
      TEST_DATA_COLLECTIONS.map(async ({ key, name }) => {
        const res = await db.collection(name).deleteMany({});
        return [key, res.deletedCount ?? 0] as const;
      })
    );

    const cleared = Object.fromEntries(results);

    return NextResponse.json(
      { ok: true, cleared },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[POST /api/admin/reset]', err);
    return NextResponse.json(
      { ok: false, error: 'Erreur serveur lors de la réinitialisation.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
