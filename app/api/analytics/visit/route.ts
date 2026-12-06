import { NextRequest, NextResponse } from 'next/server';
import {
  readAnalyticsStoreFromDb,
  recordVisitInDb,
  type AnalyticsStoreSnapshot,
} from '@/lib/server/analytics-db';

export const dynamic = 'force-dynamic';

function isValidCalendarDay(dayStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dayStr)) return false;
  const parsed = new Date(`${dayStr}T12:00:00Z`);
  if (!Number.isFinite(parsed.getTime())) return false;
  const y = Number(dayStr.slice(0, 4));
  const m = Number(dayStr.slice(5, 7));
  return y >= 2020 && y <= 2100 && m >= 1 && m <= 12;
}

function sanitizeDayKey(raw?: string | null): string {
  const now = new Date();
  const fallback = now.toISOString().slice(0, 10);
  if (!raw || !isValidCalendarDay(raw)) {
    return fallback;
  }
  const parsed = new Date(`${raw}T12:00:00Z`);
  // Accept client calendar date if within 36 hours of server UTC (timezone accuracy)
  const diffHours = Math.abs(parsed.getTime() - now.getTime()) / (1000 * 60 * 60);
  return diffHours <= 36 ? raw : fallback;
}

function buildAnalyticsSummary(
  store: AnalyticsStoreSnapshot,
  selectedDay: string,
  selectedMonth: string,
  selectedYear: string
) {
  const dayBucket = store.days[selectedDay];
  const dayUnique = dayBucket ? dayBucket.visitors.length : 0;
  const dayVisits = dayBucket ? dayBucket.visits : 0;

  const monthVisitorSet = new Set<string>();
  let monthVisits = 0;

  const yearVisitorSet = new Set<string>();
  let yearVisits = 0;

  const allTimeVisitorSet = new Set<string>();
  let allTimeVisits = 0;

  const availableYearsSet = new Set<string>([selectedYear]);
  const monthBucketsMap = new Map<string, { visitors: Set<string>; visits: number }>();
  const yearBucketsMap = new Map<string, { visitors: Set<string>; visits: number }>();

  for (const [dayKey, bucket] of Object.entries(store.days)) {
    const y = dayKey.slice(0, 4);
    const m = dayKey.slice(0, 7);
    availableYearsSet.add(y);

    for (const v of bucket.visitors) {
      allTimeVisitorSet.add(v);
    }
    allTimeVisits += bucket.visits;

    if (m === selectedMonth) {
      for (const v of bucket.visitors) monthVisitorSet.add(v);
      monthVisits += bucket.visits;
    }

    if (y === selectedYear) {
      for (const v of bucket.visitors) yearVisitorSet.add(v);
      yearVisits += bucket.visits;

      const existingM = monthBucketsMap.get(m) ?? {
        visitors: new Set<string>(),
        visits: 0,
      };
      for (const v of bucket.visitors) existingM.visitors.add(v);
      existingM.visits += bucket.visits;
      monthBucketsMap.set(m, existingM);
    }

    const existingY = yearBucketsMap.get(y) ?? {
      visitors: new Set<string>(),
      visits: 0,
    };
    for (const v of bucket.visitors) existingY.visitors.add(v);
    existingY.visits += bucket.visits;
    yearBucketsMap.set(y, existingY);
  }

  // Last 14 days ending at selectedDay (ascending)
  const last14Days: { key: string; label: string; uniqueVisitors: number; visits: number }[] = [];
  const anchorDate = new Date(`${selectedDay}T12:00:00Z`);
  for (let offset = 13; offset >= 0; offset--) {
    const d = new Date(anchorDate.getTime() - offset * 86400000);
    const key = d.toISOString().slice(0, 10);
    const b = store.days[key];
    last14Days.push({
      key,
      label: `${key.slice(8, 10)}/${key.slice(5, 7)}`,
      uniqueVisitors: b ? b.visitors.length : 0,
      visits: b ? b.visits : 0,
    });
  }

  // 12 months of selectedYear
  const monthNames = [
    'Jan',
    'Fév',
    'Mar',
    'Avr',
    'Mai',
    'Juin',
    'Juil',
    'Août',
    'Sep',
    'Oct',
    'Nov',
    'Déc',
  ];
  const monthsOfYear = monthNames.map((label, idx) => {
    const mm = String(idx + 1).padStart(2, '0');
    const key = `${selectedYear}-${mm}`;
    const entry = monthBucketsMap.get(key);
    return {
      key,
      label,
      uniqueVisitors: entry ? entry.visitors.size : 0,
      visits: entry ? entry.visits : 0,
    };
  });

  const yearsBreakdown = Array.from(availableYearsSet)
    .sort()
    .map((y) => {
      const entry = yearBucketsMap.get(y);
      return {
        key: y,
        label: y,
        uniqueVisitors: entry ? entry.visitors.size : 0,
        visits: entry ? entry.visits : 0,
      };
    });

  return {
    selectedDay,
    selectedMonth,
    selectedYear,
    day: { uniqueVisitors: dayUnique, visits: dayVisits },
    month: { uniqueVisitors: monthVisitorSet.size, visits: monthVisits },
    year: { uniqueVisitors: yearVisitorSet.size, visits: yearVisits },
    allTime: { uniqueVisitors: allTimeVisitorSet.size, visits: allTimeVisits },
    availableYears: Array.from(availableYearsSet).sort((a, b) => b.localeCompare(a)),
    last14Days,
    monthsOfYear,
    yearsBreakdown,
    recentEntries: store.recentEntries.slice(0, 15),
  };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const nowDay = new Date().toISOString().slice(0, 10);
  const rawDay = searchParams.get('day');
  const rawMonth = searchParams.get('month');
  const rawYear = searchParams.get('year');

  const selectedDay = rawDay && isValidCalendarDay(rawDay) ? rawDay : nowDay;
  const selectedMonth =
    rawMonth &&
    /^\d{4}-(0[1-9]|1[0-2])$/.test(rawMonth) &&
    Number(rawMonth.slice(0, 4)) >= 2020 &&
    Number(rawMonth.slice(0, 4)) <= 2100
      ? rawMonth
      : selectedDay.slice(0, 7);
  const selectedYear =
    rawYear &&
    /^\d{4}$/.test(rawYear) &&
    Number(rawYear) >= 2020 &&
    Number(rawYear) <= 2100
      ? rawYear
      : selectedMonth.slice(0, 4);

  const store = await readAnalyticsStoreFromDb();
  return NextResponse.json(
    buildAnalyticsSummary(store, selectedDay, selectedMonth, selectedYear)
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      visitorId?: unknown;
      path?: unknown;
      dayKey?: unknown;
    };

    const rawPathRaw =
      typeof body.path === 'string' && body.path.trim()
        ? body.path.trim().replace(/[\r\n\t]/g, '').slice(0, 160)
        : '/';
    const rawPath = rawPathRaw.startsWith('/') ? rawPathRaw : `/${rawPathRaw}`;

    // Do not count visits to the Admin console itself
    if (rawPath.startsWith('/admin')) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const ua = req.headers.get('user-agent') || '';
    const forwarded = req.headers.get('x-forwarded-for') || 'local';
    const rawVisitorId =
      typeof body.visitorId === 'string' && body.visitorId.trim()
        ? body.visitorId.trim().replace(/[^\w:.-]/g, '').slice(0, 80)
        : `anon:${forwarded.split(',')[0].trim()}:${ua.slice(0, 40)}`;

    const dayKey = sanitizeDayKey(
      typeof body.dayKey === 'string' ? body.dayKey : undefined
    );

    const updated = await recordVisitInDb({
      dayKey,
      visitorId: rawVisitorId,
      path: rawPath,
    });

    return NextResponse.json({ ok: true, ...updated });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
