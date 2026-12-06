import { NextRequest, NextResponse } from 'next/server';
import {
  updateClientProfileInDb,
  updateClientSubscriptionDeliveryInDb,
} from '@/lib/server/clients-db';
import type { ClientAccount } from '@/lib/data';

export const dynamic = 'force-dynamic';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ email: string }> }
) {
  try {
    const { email } = await context.params;
    const decodedEmail = decodeURIComponent(email);
    const body = (await request.json()) as {
      action?: 'profile' | 'delivery';
      profile?: Partial<
        Pick<ClientAccount, 'name' | 'telegram' | 'preferredNetwork'>
      >;
      subscriptionId?: string;
      delivery?: {
        deliveredLogin?: string;
        deliveredSecret?: string;
        activationGuide?: string;
      };
    };

    if (body?.action === 'delivery' && body.subscriptionId && body.delivery) {
      const updated = await updateClientSubscriptionDeliveryInDb(
        decodedEmail,
        body.subscriptionId,
        body.delivery
      );
      if (!updated) {
        return NextResponse.json(
          { ok: false, error: 'Client account not found' },
          { status: 404 }
        );
      }
      return NextResponse.json({ ok: true, account: updated });
    }

    if (body?.action === 'profile' && body.profile) {
      const updated = await updateClientProfileInDb(decodedEmail, body.profile);
      if (!updated) {
        return NextResponse.json(
          { ok: false, error: 'Client account not found' },
          { status: 404 }
        );
      }
      return NextResponse.json({ ok: true, account: updated });
    }

    return NextResponse.json(
      { ok: false, error: 'Invalid client update payload' },
      { status: 400 }
    );
  } catch (error) {
    console.error('PATCH /api/clients/[email] error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to update client account' },
      { status: 500 }
    );
  }
}
