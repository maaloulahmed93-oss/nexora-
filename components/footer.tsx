'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { NexoraMark, BinanceUsdtEmblem } from '@/components/brand-artwork';
import { LanguageSwitcher } from '@/components/language-switcher';
import { useLanguage } from '@/context/language-context';
import { useStore } from '@/context/store-context';

export function Footer() {
  const { paymentConfig, products } = useStore();
  const { t, localizeProduct, isAdminRoute } = useLanguage();

  const brandName = (paymentConfig.siteName || 'Maxxstram').trim() || 'Maxxstram';
  const brandTagline =
    (paymentConfig.siteTagline || 'IPTV Store').trim() ||
    'IPTV Store';
  const featuredProducts = useMemo(
    () => products.map((p) => localizeProduct(p)),
    [products, localizeProduct]
  );

  return (
    <footer className="mt-auto border-t border-white/10 bg-[#070617] relative overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8B5CF6]/60 to-transparent"
      />
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div>
            <Link href="/" className="flex items-center gap-3 mb-3">
              <NexoraMark size="md" />
              <div className="flex flex-col leading-none">
                <span className="font-display font-extrabold text-xl tracking-[0.04em] text-white">
                  {brandName}
                </span>
                <span className="mt-0.5 text-[10px] font-medium tracking-[0.14em] text-[#A5A3C7]">
                  — {brandTagline} —
                </span>
              </div>
            </Link>
            <p className="text-sm text-[#A5A3C7] leading-relaxed max-w-xs">
              {t('More than a store... A gateway to')}{' '}
              <span className="text-[#C4B5FD] font-medium">{t('digital')}</span>!
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h2 className="font-display font-semibold text-sm text-white mb-3">
              {t('Navigation')}
            </h2>
            <ul className="space-y-2 text-sm text-[#A5A3C7]">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  {t('Home')}
                </Link>
              </li>
              <li>
                <Link
                  href="/boutique"
                  className="hover:text-white transition-colors"
                >
                  {t('Shop')}
                </Link>
              </li>
              <li>
                <Link
                  href="/comparatif"
                  className="hover:text-white transition-colors"
                >
                  {t('Compare All 9 Plans')}
                </Link>
              </li>
              <li>
                <Link
                  href="/guide"
                  className="hover:text-white transition-colors"
                >
                  {t('Setup Guide')}
                </Link>
              </li>
              <li>
                <Link
                  href="/#apropos"
                  className="hover:text-white transition-colors"
                >
                  {t('About')}
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-white transition-colors">
                  {t('FAQ')}
                </Link>
              </li>
            </ul>
          </div>

          {/* All 9 Subscriptions synced with Admin */}
          <div>
            <h2 className="font-display font-semibold text-sm text-white mb-3">
              {t('All 12-Month Plans')}
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-x-4 gap-y-1.5 text-sm text-[#A5A3C7]">
              {featuredProducts.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/produit/${item.slug}`}
                    className="hover:text-white transition-colors"
                  >
                    {item.name} ({item.startingPriceUsdt} $)
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Paiement USDT */}
          <div>
            <h2 className="font-display font-semibold text-sm text-white mb-3">
              {t('Secure Payment')}
            </h2>
            <div className="rounded-2xl bg-[#0D0B24] border border-white/10 p-4">
              <div className="flex items-center gap-3">
                <BinanceUsdtEmblem compact />
                <div className="text-xs leading-snug">
                  <p className="font-semibold text-white">BEP20 (BSC) ($)</p>
                  <p className="text-[#F59E0B] font-semibold">{t('via BINANCE')}</p>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-white/10 flex items-center gap-2 text-xs text-[#A5A3C7]">
                <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
                <span>{t('Instant delivery & full warranty')}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A5A3C7]">
          <p>
            {t('© {year} NEXORA Digital Store. All rights reserved.', {
              year: Math.max(2027, new Date().getFullYear()),
            }).replace('NEXORA Digital Store', `${brandName} ${brandTagline}`)}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            {!isAdminRoute && <LanguageSwitcher upward align="right" />}
            <Link
              href="/admin"
              className="text-[11px] text-[#A5A3C7]/70 hover:text-[#C4B5FD] transition-colors underline underline-offset-4"
            >
              {t('Admin Account')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
