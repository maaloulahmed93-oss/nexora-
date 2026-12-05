'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const VISITOR_UID_KEY = 'nexora_visitor_uid_v1';

function getLocalDayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getOrCreateVisitorId(): string {
  try {
    const existing = window.localStorage.getItem(VISITOR_UID_KEY);
    if (existing && existing.trim()) {
      return existing.trim();
    }
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `v_${crypto.randomUUID()}`
        : `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(VISITOR_UID_KEY, generated);
    return generated;
  } catch {
    return `v_mem_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }
}

export function VisitorTracker() {
  const pathname = usePathname() || '/';
  const lastTrackedRef = useRef<string>('');

  useEffect(() => {
    if (pathname.startsWith('/admin')) return;

    const dayKey = getLocalDayKey();
    const visitSignature = `${dayKey}|${pathname}`;
    if (lastTrackedRef.current === visitSignature) return;
    lastTrackedRef.current = visitSignature;

    const visitorId = getOrCreateVisitorId();
    const sendBeacon = () => {
      fetch('/api/analytics/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitorId,
          path: pathname,
          dayKey,
        }),
        keepalive: true,
      }).catch(() => {
        // Silent fail so storefront browsing is never interrupted
      });
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(sendBeacon, { timeout: 1500 });
      return () => {
        win.cancelIdleCallback?.(idleId);
      };
    }

    const timer = window.setTimeout(sendBeacon, 400);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return null;
}
