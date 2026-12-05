'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Play,
  X,
} from 'lucide-react';
import { useLanguage } from '@/context/language-context';
import { useStore } from '@/context/store-context';

export function HeroSection() {
  const { t } = useLanguage();
  const { paymentConfig } = useStore();
  const brandName = (paymentConfig.siteName || 'Maxxstram').trim() || 'Maxxstram';
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <>
      <section className="relative overflow-hidden pt-10 pb-10 lg:pt-14 lg:pb-12">
        {/* Lightweight GPU-free Radial Atmospheric Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[720px] h-[420px] rounded-full bg-[radial-gradient(closest-side,rgba(139,92,246,0.22),transparent)]" />
          <div className="absolute top-28 left-1/2 -translate-x-1/2 w-[680px] h-[460px] rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.18),transparent)]" />
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[480px] h-[260px] rounded-full bg-[radial-gradient(closest-side,rgba(6,182,218,0.14),transparent)]" />
        </div>

        <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
          {/* Top Tag */}
          <div className="inline-flex items-center rounded-full bg-[#19133D]/90 border border-[#8B5CF6]/45 px-4 py-1.5 text-xs sm:text-[13px] font-medium text-[#D8B4FE] shadow-[0_0_24px_rgba(139,92,246,0.2)] mb-4">
            {t('Your Digital Subscriptions in One Place')}
          </div>

          {/* Main Headline */}
          <h1 className="font-display font-extrabold text-[2.35rem] sm:text-[3.35rem] lg:text-[3.95rem] leading-[1.06] tracking-tight text-white text-balance max-w-4xl">
            <span>
              {t('Entertainment')} {t('Unlimited!')}
            </span>
            <span className="mt-2 block text-lg sm:text-2xl lg:text-[1.65rem] font-bold tracking-normal text-[#C4B5FD]">
              {t('12-Month 4K IPTV, Sports & VOD Subscriptions')}
            </span>
          </h1>

          {/* Supporting Text */}
          <p className="mt-4 text-[15px] sm:text-lg text-[#D1CFE8] leading-relaxed max-w-2xl">
            {t('Access your favorite platforms with')}{' '}
            <span className="text-white underline decoration-[#8B5CF6]/80 decoration-2 underline-offset-4">
              {t('security')}
            </span>
            ,{' '}
            <span className="text-white underline decoration-[#8B5CF6]/80 decoration-2 underline-offset-4">
              {t('speed')}
            </span>{' '}
            {t('and at the best price.')}
          </p>

          {/* Single Elevated Demo CTA Button */}
          <div className="mt-7 flex items-center justify-center relative z-10">
            <button
              type="button"
              onClick={() => setDemoOpen(true)}
              className="group relative inline-flex items-center p-[1.5px] rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#6366F1] to-[#06B6DA] shadow-[0_12px_36px_-6px_rgba(139,92,246,0.55),0_0_26px_rgba(6,182,218,0.28)] hover:shadow-[0_16px_44px_-4px_rgba(139,92,246,0.75),0_0_34px_rgba(6,182,218,0.42)] transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <span className="inline-flex items-center gap-3.5 rounded-full bg-gradient-to-r from-[#171142] via-[#120F35] to-[#0E163B] group-hover:from-[#211859] group-hover:to-[#132052] pl-2.5 pr-5 py-2.5 text-sm sm:text-[15px] font-display font-semibold tracking-wide text-white transition-colors duration-200">
                <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#8B5CF6] via-[#6366F1] to-[#06B6DA] flex items-center justify-center shadow-[0_0_16px_rgba(139,92,246,0.75)] transition-transform duration-200 group-hover:scale-105">
                  <Play className="w-3.5 h-3.5 text-white fill-white translate-x-[1px]" />
                </span>
                <span>{t('View Guide')}</span>
                <ArrowRight className="w-4 h-4 text-[#C4B5FD] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-white" />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Interactive Guide Modal ("View Guide") */}
      {demoOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#070617]/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setDemoOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-3xl nexora-glass border border-[#8B5CF6]/45 p-6 sm:p-8 shadow-[0_28px_80px_rgba(0,0,0,0.85)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C4B5FD]">
                  {t('User Guide')}
                </p>
                <h2 className="mt-1 font-display font-bold text-2xl text-white">
                  {t('How does NEXORA work?').replace(/NEXORA/g, brandName)}
                </h2>
              </div>
              <button
                type="button"
                aria-label={t('Close guide')}
                onClick={() => setDemoOpen(false)}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  step: '01',
                  title: t('Choose your plan'),
                  desc: t(
                    'Select MovieTop IPTV, Shark IPTV 4K or Alpha ACs in a 12-Month annual plan.'
                  ),
                },
                {
                  step: '02',
                  title: t('Pay in $'),
                  desc: t(
                    'Pay securely via Binance Pay or BEP20 (BSC) ($) transfer with no hidden fees.'
                  ),
                },
                {
                  step: '03',
                  title: t('Instant access'),
                  desc: t(
                    'Receive your credentials and order confirmation within minutes.'
                  ),
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl bg-[#0D0B24] border border-white/10 p-4"
                >
                  <span className="font-mono-tabular text-xs font-bold text-[#8B5CF6]">
                    {t('STEP {step}', { step: item.step })}
                  </span>
                  <h3 className="mt-1.5 font-display font-bold text-sm text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#A5A3C7] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" />
              <p className="text-xs sm:text-sm text-emerald-100">
                {t(
                  'All our subscriptions include a full warranty for the entire duration and responsive 24/7 customer support.'
                )}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDemoOpen(false)}
                className="px-4 py-2.5 rounded-full text-xs font-semibold text-[#A5A3C7] hover:text-white cursor-pointer"
              >
                {t('Close')}
              </button>
              <Link
                href="/boutique"
                onClick={() => setDemoOpen(false)}
                className="nexora-btn-primary rounded-full px-5 py-2.5 text-xs font-semibold text-white inline-flex items-center gap-2"
              >
                <span>{t('Explore the Shop')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
