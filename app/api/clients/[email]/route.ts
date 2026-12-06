import { NextRequest, NextResponse } from 'next/server';
import {
  deleteClientAccountInDb,
  deleteClientSubscriptionInDb,
  updateClientProfileInDb,
  updateClientSubscriptionDeliveryInDb,
} from '@/lib/server/clients-db';
import {
  isAdminAuthenticated,
  isAdminOrMatchingClient,
} from '@/lib/server/auth';
import type { ClientAccount } from '@/lib/data';

export const dynamic = 'force-dynamic';

const NO_CACHE = {
  'Cache-Control': 'no-store, no-cache, must-revalidate',
};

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
      if (!isAdminAuthenticated(request)) {
        return NextResponse.json(
          { ok: false, error: 'Unauthorized' },
          { status: 401, headers: NO_CACHE }
        );
      }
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
      if (!isAdminOrMatchingClient(request, decodedEmail)) {
        return NextResponse.json(
          { ok: false, error: 'Unauthorized' },
          { status: 401, headers: NO_CACHE }
        );
      }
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

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ email: string }> }
) {
  try {
    if (!isAdminAuthenticated(request)) {
      return NextResponse.json(
        { ok: false, error: 'Unauthorized' },
        { status: 401, headers: NO_CACHE }
      );
    }
    const { email } = await context.params;
    const decodedEmail = decodeURIComponent(email);
    const { searchParams } = new URL(request.url);
    const subscriptionId = searchParams.get('subscriptionId')?.trim();

    if (subscriptionId) {
      const updated = await deleteClientSubscriptionInDb(
        decodedEmail,
        subscriptionId
      );
      if (!updated) {
        return NextResponse.json(
          { ok: false, error: 'Client account not found' },
          { status: 404, headers: NO_CACHE }
        );
      }
      return NextResponse.json(
        { ok: true, account: updated },
        { headers: NO_CACHE }
      );
    }

    const deleted = await deleteClientAccountInDb(decodedEmail);
    if (!deleted) {
      return NextResponse.json(
        { ok: false, error: 'Client account not found' },
        { status: 404, headers: NO_CACHE }
      );
    }

    return NextResponse.json(
      { ok: true, deletedEmail: decodedEmail.trim().toLowerCase() },
      { headers: NO_CACHE }
    );
  } catch (error) {
    console.error('DELETE /api/clients/[email] error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to delete client account' },
      { status: 500, headers: NO_CACHE }
    );
  }
}
