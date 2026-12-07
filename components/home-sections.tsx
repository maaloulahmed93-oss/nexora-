'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Gem,
  Headphones,
  Rocket,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useStore } from '@/context/store-context';
import { useLanguage } from '@/context/language-context';
import { ProductCard } from '@/components/product-card';
import {
  BinanceQrCode,
  BinanceUsdtEmblem,
  NexoraMark,
} from '@/components/brand-artwork';

export function TrustHighlightsSection() {
  const { t } = useLanguage();
  const { paymentConfig } = useStore();
  const [failedSrc, setFailedSrc] = useState<string>('');
  const customImageUrl = (paymentConfig.heroShowcaseImageUrl ?? '').trim();
  const hasValidCustom = Boolean(customImageUrl) && failedSrc !== customImageUrl;
  const fitMode = paymentConfig.heroShowcaseFit === 'contain' ? 'contain' : 'cover';

  const pillars = [
    {
      icon: Zap,
      title: t('Instant Delivery'),
      description: t(
        'Receive your MovieTop IPTV, Shark IPTV 4K and Alpha ACs access within minutes after validation.'
      ),
    },
    {
      icon: ShieldCheck,
      title: t('Secure Payment ($ - Binance)'),
      description: t(
        'Encrypted $ transactions via Binance Pay or BEP20 (BSC), reliable and without hidden fees.'
      ),
    },
    {
      icon: Headphones,
      title: t('24/7 Support'),
      description: t(
        'A responsive team available at any time to assist you before and after your purchase.'
      ),
    },
  ];

  return (
    <section className="relative py-8 lg:py-12 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-[520px] h-[300px] rounded-full bg-[radial-gradient(closest-side,rgba(59,130,246,0.16),transparent)]"
      />
      <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Text & 3 Trust Pillars */}
          <div className="lg:col-span-6 space-y-5 lg:pr-2">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span
                  aria-hidden="true"
                  className="w-1.5 h-5 rounded-full bg-gradient-to-b from-[#A78BFA] to-[#06B6DA] shadow-[0_0_12px_rgba(139,92,246,0.8)]"
                />
                <h2 className="font-display font-bold text-xl sm:text-2xl text-white tracking-tight">
                  {t('Active & Guaranteed Pro Accounts')}
                </h2>
              </div>
              <p className="text-sm text-[#A5A3C7] leading-relaxed">
                {t(
                  'Enjoy your favorite platforms on TV, PC, tablet, and smartphone with complete peace of mind.'
                )}
              </p>
            </div>

            <div className="space-y-4">
              {pillars.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#8B5CF6]/15 border border-[#8B5CF6]/40 flex items-center justify-center shadow-[0_0_18px_rgba(139,92,246,0.3)] shrink-0 mt-0.5">
                      <Icon className="w-5 h-5 text-[#C4B5FD]" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-sm sm:text-[15px] text-white">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs sm:text-[13px] text-[#A5A3C7] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Locked 1280:720 (16:9) Showcase Frame matched to adjacent text */}
          <div className="lg:col-span-6 w-full flex items-center justify-center">
            <div className="relative w-full">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-full bg-[radial-gradient(closest-side,rgba(139,92,246,0.24),rgba(16,185,129,0.12)_55%,transparent)]"
              />
              <div className="relative w-full aspect-[1280/720] rounded-3xl overflow-hidden bg-[#070617] border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.65),0_0_36px_rgba(139,92,246,0.18)] flex items-center justify-center">
                {hasValidCustom ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={customImageUrl}
                      alt="Maxxstram IPTV — Vitrine Principale"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => setFailedSrc(customImageUrl)}
                      className={`relative w-full h-full select-none ${
                        fitMode === 'contain'
                          ? 'object-contain p-2 drop-shadow-[0_12px_28px_rgba(0,0,0,0.85)]'
                          : 'object-cover object-center'
                      }`}
                    />
                  </>
                ) : (
                  <Image
                    src="/assets/aistudio/IMG-20261203-WA0017_1__2f258f13.jpg"
                    alt="Maxxstram IPTV — beIN SPORTS, OSN Movies, Cartoon Network & Nat Geo Wild"
                    fill
                    priority
                    fetchPriority="high"
                    quality={85}
                    sizes="(max-width: 1024px) 100vw, 640px"
                    referrerPolicy="no-referrer"
                    className="object-cover object-center select-none"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PopularProductsSection() {
  const { products } = useStore();
  const { t } = useLanguage();
  
  // Split products into categories
  const { topProducts, popularProducts, newProducts } = useMemo(() => {
    const homeProducts = products.filter((p) => p.isPopularHome);
    
    // First 5 products are TOP regardless of their badge
    const top = homeProducts.slice(0, 5);
    
    // Remaining products split by badge
    const remaining = homeProducts.slice(5);
    const popular = remaining.filter((p) => p.badge === 'Populaire');
    const newest = remaining.filter((p) => p.badge === 'Nouveau');
    
    return {
      topProducts: top,
      popularProducts: popular,
      newProducts: newest,
    };
  }, [products]);

  return (
    <section className="py-6 lg:py-8">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* TOP Products Section */}
        {topProducts.length > 0 && (
          <div>
            <div className="flex items-center justify-between gap-4 mb-5">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="w-1.5 h-6 rounded-full bg-gradient-to-b from-[#F59E0B] to-[#EF4444] shadow-[0_0_12px_rgba(245,158,11,0.8)]"
                />
                <h2 className="font-display font-bold text-xl sm:text-2xl text-white tracking-tight">
                  {t('TOP Subscriptions')}
                </h2>
              </div>

              <Link
                href="/boutique"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#C4B5FD] hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t('View all products')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-5">
              {topProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )}

        {/* Popular Products Section */}
        {popularProducts.length > 0 && (
          <div>
            <div className="flex items-center gap-3 mb-5">
              <span
                aria-hidden="true"
                className="w-1.5 h-6 rounded-full bg-gradient-to-b from-[#A78BFA] to-[#6366F1] shadow-[0_0_12px_rgba(139,92,246,0.8)]"
              />
              <h2 className="font-display font-bold text-xl sm:text-2xl text-white tracking-tight">
                {t('Popular Subscriptions')}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {popularProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )}

        {/* New Products Section */}
        {newProducts.length > 0 && (
          <div>
            <div className="flex items-center gap-3 mb-5">
              <span
                aria-hidden="true"
                className="w-1.5 h-6 rounded-full bg-gradient-to-b from-[#10B981] to-[#06B6DA] shadow-[0_0_12px_rgba(16,185,129,0.8)]"
              />
              <h2 className="font-display font-bold text-xl sm:text-2xl text-white tracking-tight">
                {t('New Subscriptions')}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {newProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function BenefitsAndAdvantagesBar() {
  const { paymentConfig } = useStore();
  const { t } = useLanguage();
  const benefits = [
    {
      icon: ShieldCheck,
      title: t('Secure Payment'),
      sub: t('$ Guarantee'),
    },
    {
      icon: Rocket,
      title: t('Fast Delivery'),
      sub: t('Ultra Fast'),
    },
    {
      icon: Headphones,
      title: t('Responsive Support'),
      sub: t('24/7 Assistance'),
    },
    {
      icon: Gem,
      title: t('Best Prices'),
      sub: t('Guaranteed Rates'),
    },
    {
      icon: Zap,
      title: t('Professional Service'),
      sub: t('100% Reliability'),
    },
  ];

  const brandName = (paymentConfig.siteName || 'Maxxstram').trim() || 'Maxxstram';

  return (
    <section id="apropos" className="py-6 lg:py-8">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl nexora-glass border border-[#8B5CF6]/35 p-5 sm:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.65),0_0_36px_rgba(139,92,246,0.16)] overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 top-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-[radial-gradient(closest-side,rgba(139,92,246,0.18),transparent)]"
          />

          <div className="relative flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-6">
            {/* Brand Advantages Intro */}
            <div className="xl:max-w-[235px] shrink-0">
              <h2 className="font-display font-bold text-lg text-white leading-snug">
                {t('Why Choose NEXORA?').replace(/NEXORA/g, brandName)}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#A5A3C7]">
                {t('A simple and reliable shopping experience')}
              </p>
            </div>

            {/* 5 Benefits Bar with Glowing Purple Icons & Thin Vertical Separators */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 xl:gap-0 flex-1">
              {benefits.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div
                    key={index}
                    className={`flex flex-col items-center text-center px-3 ${
                      index !== 0 ? 'xl:border-l xl:border-white/10' : ''
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#8B5CF6]/15 border border-[#8B5CF6]/40 flex items-center justify-center shadow-[0_0_18px_rgba(139,92,246,0.38)] mb-2">
                      <Icon className="w-5 h-5 text-[#C4B5FD]" />
                    </div>
                    <span className="font-display font-semibold text-xs text-white">
                      {item.title}
                    </span>
                    <span className="mt-0.5 text-[11px] text-[#A5A3C7]">
                      {item.sub}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Dedicated Binance & USDT Highlight Panel */}
            <Link
              href="/checkout"
              className="group rounded-2xl bg-gradient-to-r from-[#1A143A] via-[#1C1630] to-[#112423] border border-[#F59E0B]/40 hover:border-[#F59E0B]/80 px-4 py-3 flex items-center gap-3.5 shadow-[0_0_28px_rgba(245,158,11,0.18)] transition-all shrink-0"
            >
              <BinanceUsdtEmblem />
              <div className="leading-tight">
                <span className="block text-[11px] font-medium text-white/85">
                  {t('Payment in')}
                </span>
                <span className="block font-display font-bold text-xs sm:text-sm text-white">
                  BEP20 (BSC) ($)
                </span>
                <span className="block text-xs font-bold text-[#F59E0B]">
                  {t('via BINANCE')}
                </span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PurchaseProcessSection() {
  const { paymentConfig } = useStore();
  const { t } = useLanguage();
  const brandName = (paymentConfig.siteName || 'Maxxstram').trim() || 'Maxxstram';
  const steps = [
    {
      num: '01',
      title: t('Choose your subscription (12 Months)'),
      desc: t(
        'Browse our MovieTop IPTV, Shark IPTV 4K and Alpha ACs (12 Months) plans with renewal from your account.'
      ),
    },
    {
      num: '02',
      title: t('Pay via Binance ID or QR Code'),
      desc: t(
        'Simply scan the Binance Pay QR Code or transfer via our Binance ID / BEP20 (BSC) ($) with zero fees.'
      ),
    },
    {
      num: '03',
      title: t('Receive your confirmation'),
      desc: t(
        'Get your order summary and digital credentials immediately in your client area.'
      ),
    },
  ];

  return (
    <section className="py-10 lg:py-14">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* 3 Steps */}
          <div className="lg:col-span-8 rounded-3xl bg-[#0D0B24]/90 border border-white/10 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="w-1.5 h-5 rounded-full bg-[#8B5CF6]" />
                <h2 className="font-display font-bold text-xl sm:text-2xl text-white">
                  {t('How to order in 3 simple steps')}
                </h2>
              </div>
              <p className="text-sm text-[#A5A3C7]">
                {t(
                  'A seamless flow designed to activate your entertainment in minutes.'
                )}
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              {steps.map((step) => (
                <div
                  key={step.num}
                  className="rounded-2xl bg-[#120F31]/85 border border-white/10 p-5 flex flex-col justify-between hover:border-[#8B5CF6]/45 transition-colors"
                >
                  <div>
                    <span className="inline-block font-mono-tabular text-xs font-bold text-[#C4B5FD] bg-[#8B5CF6]/15 border border-[#8B5CF6]/35 rounded-lg px-2.5 py-1">
                      {step.num}
                    </span>
                    <h3 className="mt-3 font-display font-bold text-base text-white">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-xs text-[#A5A3C7] leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dedicated Binance & USDT Visual Panel (ID + Scan QR Code) */}
          <div className="lg:col-span-4 rounded-3xl bg-gradient-to-br from-[#17123B] via-[#110E2D] to-[#091D20] border border-[#F59E0B]/35 p-6 sm:p-7 flex flex-col justify-between shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
            <div>
              <div className="flex items-center justify-between gap-3">
                <BinanceUsdtEmblem />
                <span className="text-[11px] font-mono-tabular font-semibold text-[#F59E0B] bg-[#F59E0B]/15 border border-[#F59E0B]/35 px-2.5 py-1 rounded-full">
                  {t('ID & QR Code')}
                </span>
              </div>

              <h3 className="mt-4 font-display font-bold text-xl text-white">
                {t('Pay on Binance via ID or QR Scan')}
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm text-[#C7C5E2] leading-relaxed">
                {t(
                  'Open the Binance app, scan the QR Code at checkout or use our Binance Pay ID in 10 seconds.'
                )}
              </p>

              {/* Illustrative Mini QR & Pay ID Preview (not linked to live Payment Config) */}
              <div className="mt-4 rounded-2xl bg-[#070617]/85 border border-white/10 p-3.5 flex items-center gap-3.5">
                <BinanceQrCode variant="binance" size="sm" />
                <div className="space-y-1.5 min-w-0">
                  <span className="block text-[11px] font-semibold text-[#F59E0B]">
                    {t('Binance Pay · 0 Fees')}
                  </span>
                  <p className="font-mono-tabular text-xs font-bold text-white truncate">
                    {t('ID : ••••••••• (Checkout)')}
                  </p>
                  <ul className="space-y-1 text-[11px] text-[#A5A3C7]">
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                      <span>{t('Instant QR Scan')}</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                      <span>{t('BEP20 (BSC) network supported')}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <NexoraMark size="sm" />
                <span className="text-xs font-semibold text-white">
                  {t('NEXORA Checkout').replace(/NEXORA/g, brandName)}
                </span>
              </div>
              <Link
                href="/checkout"
                className="text-xs font-semibold text-[#F59E0B] hover:text-amber-300 inline-flex items-center gap-1"
              >
                <span>{t('Pay now')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FaqAndContactSection() {
  const { t, getLocalizedFaq } = useLanguage();
  const faqItems = getLocalizedFaq();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-8 lg:py-14 border-t border-white/10">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* FAQ Accordion */}
        <div id="faq" className="max-w-4xl mx-auto scroll-mt-24">
          <div className="flex items-center gap-3 mb-2">
            <span className="w-1.5 h-5 rounded-full bg-[#8B5CF6]" />
            <h2 className="font-display font-bold text-xl sm:text-2xl text-white">
              {t('Frequently Asked Questions (FAQ)')}
            </h2>
          </div>
          <p className="text-sm text-[#A5A3C7] mb-5">
            {t(
              'Everything you need to know about our subscriptions, guarantees and $ payments.'
            )}
          </p>

          <div className="space-y-3">
            {faqItems.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl bg-[#0D0B24] border border-white/10 overflow-hidden transition-colors hover:border-[#8B5CF6]/40"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-display font-semibold text-sm text-white">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#C4B5FD] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <div
                    className={
                      isOpen
                        ? 'px-5 pb-4 text-xs sm:text-sm text-[#A5A3C7] leading-relaxed border-t border-white/8 pt-3'
                        : 'hidden'
                    }
                  >
                    {item.answer}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
