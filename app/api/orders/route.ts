import { NextRequest, NextResponse } from 'next/server';
import {
  createOrderInDb,
  getAllOrdersFromDb,
  getOrderByIdFromDb,
  getOrdersByEmailFromDb,
} from '@/lib/server/orders-db';
import { getSiteSettingsFromDb } from '@/lib/server/settings-db';
import type { DemoOrder } from '@/lib/data';

const DEFAULT_SERVER_PROMO_CODES = [
  { code: 'MAXXSTRAM10', discountPercent: 10, active: true },
  { code: 'MAXSTREAM10', discountPercent: 10, active: true },
  { code: 'NEXORA10', discountPercent: 10, active: true },
  { code: 'VIP10', discountPercent: 10, active: true },
  { code: 'BINANCE5', discountPercent: 5, active: true },
];

export const dynamic = 'force-dynamic';

const NO_CACHE = {
  'Cache-Control': 'no-store, no-cache, must-revalidate',
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get('scope');
    const orderId = searchParams.get('orderId')?.trim();
    const email = searchParams.get('email')?.trim();

    if (scope === 'all') {
      const orders = await getAllOrdersFromDb();
      return NextResponse.json({ ok: true, orders }, { headers: NO_CACHE });
    }

    if (orderId) {
      const order = await getOrderByIdFromDb(orderId);
      return NextResponse.json(
        { ok: true, orders: order ? [order] : [] },
        { headers: NO_CACHE }
      );
    }

    if (email) {
      const orders = await getOrdersByEmailFromDb(email);
      return NextResponse.json({ ok: true, orders }, { headers: NO_CACHE });
    }

    return NextResponse.json({ ok: true, orders: [] }, { headers: NO_CACHE });
  } catch (error) {
    console.error('GET /api/orders error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to load orders' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<DemoOrder>;
    if (!body?.id || !body?.itemsSummary) {
      return NextResponse.json(
        { ok: false, error: 'Missing required order fields' },
        { status: 400 }
      );
    }

    // Server-side promo code & total verification against MongoDB site_settings
    const itemsSubtotal = Array.isArray(body.items) && body.items.length > 0
      ? Number(
          body.items
            .reduce(
              (sum, it) =>
                sum + Number(it.unitPriceUsdt || 0) * Number(it.quantity || 1),
              0
            )
            .toFixed(2)
        )
      : Number(body.subtotalUsdt ?? body.totalUsdt ?? 0);

    let verifiedPromoCode: string | undefined = undefined;
    let verifiedDiscountUsdt = 0;
    let verifiedTotalUsdt = itemsSubtotal;

    if (body.promoCodeUsed && body.promoCodeUsed.trim()) {
      const cleanCode = body.promoCodeUsed.trim().toUpperCase();
      const siteSettings = await getSiteSettingsFromDb().catch(() => null);
      const promoRules =
        siteSettings?.promoCodes && siteSettings.promoCodes.length > 0
          ? siteSettings.promoCodes
          : DEFAULT_SERVER_PROMO_CODES;

      const matchedPromo = promoRules.find(
        (r) => r.active && r.code.trim().toUpperCase() === cleanCode
      );
      if (matchedPromo) {
        verifiedPromoCode = matchedPromo.code.trim().toUpperCase();
        verifiedDiscountUsdt = Number(
          (itemsSubtotal * (matchedPromo.discountPercent / 100)).toFixed(2)
        );
        verifiedTotalUsdt = Number(
          Math.max(0, itemsSubtotal - verifiedDiscountUsdt).toFixed(2)
        );
      }
    }

    const orderToSave: DemoOrder = {
      ...(body as DemoOrder),
      subtotalUsdt: itemsSubtotal,
      discountUsdt: verifiedDiscountUsdt,
      totalUsdt: verifiedTotalUsdt,
      promoCodeUsed: verifiedPromoCode,
    };

    const created = await createOrderInDb(orderToSave);
    return NextResponse.json(
      { ok: true, order: created },
      { status: 201, headers: NO_CACHE }
    );
  } catch (error) {
    console.error('POST /api/orders error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to create order' },
      { status: 500 }
    );
  }
}
