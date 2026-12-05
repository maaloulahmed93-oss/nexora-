'use client';

import React from 'react';
import Link from 'next/link';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';
import { useLanguage } from '@/context/language-context';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useLanguage();

  return (
    <main className="flex-1 bg-[#070617] text-white flex items-center justify-center px-4 py-20">
      <div className="max-w-md w-full rounded-3xl border border-white/10 bg-[#120F31]/85 p-8 text-center space-y-4">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-400/35 bg-rose-500/15 text-rose-300">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-white">
          {t('Something went wrong')}
        </h1>
        <p className="text-sm text-[#A5A3C7]">
          {t('We encountered a temporary issue loading this page.')}
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-2 rounded-xl nexora-btn-primary px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t('Try again')}</span>
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 px-5 py-2.5 text-sm font-semibold text-white transition"
          >
            <Home className="h-4 w-4" />
            <span>{t('Home')}</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
