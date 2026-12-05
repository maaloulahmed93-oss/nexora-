'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Headphones,
  HelpCircle,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Zap,
} from 'lucide-react';
import { Product, resolveDurationOption } from '@/lib/data';
import { BrandArtwork, BinanceUsdtEmblem } from '@/components/brand-artwork';
import { ProductCard } from '@/components/product-card';
import { useLanguage } from '@/context/language-context';
import { useStore } from '@/context/store-context';

function ProductDetailContent({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart, products } = useStore();
  const { t, localizeProduct } = useLanguage();
  const localized = localizeProduct(product);

  const activeDuration = useMemo(
    () => resolveDurationOption(localized, '12m'),
    [localized]
  );

  const [selectedAccountId, setSelectedAccountId] = useState<string>(
    localized.accountTypes[0]?.id ?? ''
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const setupSteps = useMemo(() => {
    if (!localized.activationGuide) return [];
    return localized.activationGuide
      .split('\n')
      .map((line) => line.replace(/^\s*\d+[.)]\s*/, '').trim())
      .filter(Boolean);
  }, [localized.activationGuide]);

  const productFaqs = useMemo(
    () => [
      {
        question: t('How much does {name} cost for 12 months?', {
          name: localized.name,
        }),
        answer: t(
          '{name} starts at {price} $ for a full 12-month annual subscription (1 connection), with an optional 2-simultaneous-connections plan and direct renewal from your Client Area.',
          {
            name: localized.name,
            price: localized.startingPriceUsdt,
          }
        ),
      },
      {
        question: t('Which apps and devices work with {name}?', {
          name: localized.name,
        }),
        answer: t(
          '{name} works on Samsung & LG Smart TVs, Android TV, Xiaomi Mi Box, Amazon Fire TV Stick, Apple TV, Android/iOS phones, PC/Mac (VLC), and MAG boxes via Xtream Codes API, activation codes, or M3U links (IPTV Smarters Pro, TiviMate, XCIPTV, IBO Player).',
          { name: localized.name }
        ),
      },
      {
        question: t('How fast is verification and delivery for {name}?', {
          name: localized.name,
        }),
        answer: t(
          'After paying in $ via Binance Pay or BEP20 (BSC) and uploading your payment proof, admin verification takes up to 24 hours maximum. Your credentials, code, and setup guide then unlock inside your Client Area.',
          { name: localized.name }
        ),
      },
      {
        question: t('Does {name} include a 12-month warranty and support?', {
          name: localized.name,
        }),
        answer: t(
          'Yes. Every {name} 12-month plan includes a full-year warranty, Anti-Freeze servers, and 24/7 support through the built-in Client Area Admin Chat.',
          { name: localized.name }
        ),
      },
    ],
    [localized.name, localized.startingPriceUsdt, t]
  );

  const activeAccount =
    localized.accountTypes.find((a) => a.id === selectedAccountId) ??
    localized.accountTypes[0];

  const unitPrice = activeDuration.priceUsdt + activeAccount.priceDelta;
  const totalPrice = unitPrice * quantity;

  const related = products.filter((p) => p.id !== localized.id).slice(0, 4);

  const handleBuyNow = () => {
    router.push(
      `/checkout?product=${encodeURIComponent(localized.id)}&accountType=${encodeURIComponent(
        activeAccount.id
      )}&qty=${quantity}`
    );
  };

  return (
    <main className="flex-1 bg-[#070617] py-8 lg:py-12 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-1/4 w-[480px] h-[360px] rounded-full bg-[radial-gradient(closest-side,rgba(139,92,246,0.18),transparent)]"
      />

      <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-[#A5A3C7] mb-6"
        >
          <Link href="/" className="hover:text-white transition-colors">
            {t('Home')}
          </Link>
          <span>/</span>
          <Link href="/boutique" className="hover:text-white transition-colors">
            {t('Shop')}
          </Link>
          <span>/</span>
          <span className="text-white font-medium truncate">{localized.name}</span>
        </nav>

        {/* Main Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Artwork + Specs + Description */}
          <div className="lg:col-span-6 space-y-6">
            <div className="rounded-3xl overflow-hidden border border-white/15 aspect-[4/3] sm:aspect-[16/10] shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
              <BrandArtwork
                brand={localized.brand}
                variant="detail"
                imageUrl={localized.imageUrl}
                customTitle={localized.customTitle ?? localized.name}
                customAccent={localized.customAccent}
              />
            </div>

            {/* Specs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {localized.specs.map((spec, idx) => (
                <div
                  key={`${spec.label}-${idx}`}
                  className="rounded-2xl bg-[#0D0B24] border border-white/10 p-3.5"
                >
                  <span className="block text-[11px] text-[#A5A3C7]">
                    {spec.label}
                  </span>
                  <span className="mt-1 block font-display font-semibold text-xs text-white">
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>

            {/* Detailed Features */}
            <div className="rounded-3xl bg-[#0D0B24] border border-white/10 p-6">
              <h2 className="font-display font-bold text-lg text-white">
                {t('Description & Included Benefits')}
              </h2>
              <p className="mt-2.5 text-sm text-[#C7C5E2] leading-relaxed">
                {localized.description}
              </p>
              <ul className="mt-4 space-y-2.5">
                {localized.features.map((feat, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-white/90"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick Setup & Activation Guide (matches HowTo JSON-LD) */}
            {setupSteps.length > 0 && (
              <section
                id="setup-guide"
                className="rounded-3xl bg-[#0D0B24] border border-white/10 p-6 scroll-mt-24"
              >
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-5 h-5 text-[#06B6DA] shrink-0" />
                  <h2 className="font-display font-bold text-lg text-white">
                    {t('Quick Setup & Activation Guide')}
                  </h2>
                </div>
                <p className="mt-1.5 text-xs text-[#A5A3C7]">
                  {t(
                    'Follow these steps after receiving your credentials or code in your Client Area:'
                  )}
                </p>
                <ol className="mt-4 space-y-3">
                  {setupSteps.map((stepText, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-xs sm:text-sm text-[#E2E0F5] leading-relaxed"
                    >
                      <span className="font-mono-tabular text-[11px] font-bold text-[#C4B5FD] bg-[#8B5CF6]/15 border border-[#8B5CF6]/35 rounded-lg w-6 h-6 flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{stepText}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* Product-Specific AEO FAQ (matches FAQPage JSON-LD) */}
            <section className="rounded-3xl bg-[#0D0B24] border border-white/10 p-6 space-y-3">
              <div className="flex items-center gap-2.5 mb-1">
                <HelpCircle className="w-5 h-5 text-[#C4B5FD] shrink-0" />
                <h2 className="font-display font-bold text-lg text-white">
                  {t('Frequently Asked Questions — {name}', {
                    name: localized.name,
                  })}
                </h2>
              </div>
              <div className="space-y-2.5">
                {productFaqs.map((item, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div
                      key={idx}
                      className="rounded-2xl bg-[#070617]/80 border border-white/10 overflow-hidden"
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <span className="font-display font-semibold text-xs sm:text-sm text-white">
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
                            ? 'px-4 pb-3.5 text-xs text-[#A5A3C7] leading-relaxed border-t border-white/8 pt-2.5'
                            : 'hidden'
                        }
                      >
                        {item.answer}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 rounded-3xl nexora-glass border border-[#8B5CF6]/40 p-6 sm:p-8 shadow-[0_24px_64px_rgba(0,0,0,0.75)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold text-[#C4B5FD]">
                {localized.categoryLabel} · {localized.shortTagline}
              </span>
              <div className="flex items-center gap-1.5 text-xs text-amber-300 font-semibold">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span className="font-mono-tabular">{localized.rating}</span>
                <span className="text-[#A5A3C7] font-normal">
                  {t('({count} reviews)', { count: localized.reviewsCount })}
                </span>
              </div>
            </div>

            <h1 className="mt-2 font-display font-extrabold text-3xl text-white tracking-tight">
              {localized.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="font-mono-tabular font-extrabold text-4xl text-white">
                {totalPrice} $
              </span>
              <span className="text-xs text-[#A5A3C7]">
                {t('({price} $ · 12-Month Subscription)', { price: unitPrice })}
              </span>
            </div>

            {/* 1. Annual Plan + Live Account Availability */}
            <div className="mt-6 rounded-2xl bg-[#070617]/85 border border-[#8B5CF6]/35 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-white">
                  <CalendarClock className="w-4 h-4 text-[#8B5CF6]" />
                  <span>{t('1. Single Plan: 12 Months')}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full border bg-emerald-500/15 border-emerald-400/35 text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  {t('Always available')}
                </span>
              </div>

              <div className="flex items-start gap-2.5 text-xs text-[#C7C5E2]">
                <RefreshCw className="w-4 h-4 text-[#06B6DA] shrink-0 mt-0.5" />
                <span>
                  {t('Valid for')}{' '}
                  <strong className="text-white">{t('12 full Months')}</strong>{' '}
                  {t('with')}{' '}
                  <strong className="text-white">
                    {t('renewal directly from your account')}
                  </strong>{' '}
                  {t('included to keep your preferences and history.')}
                </span>
              </div>
            </div>

            {/* Account Type Selection */}
            <div className="mt-6">
              <label className="block text-xs font-semibold text-white mb-2.5">
                {t('2. Access type')}
              </label>
              <div className="space-y-2.5">
                {localized.accountTypes.map((acc) => {
                  const selected = acc.id === activeAccount.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => setSelectedAccountId(acc.id)}
                      className={`w-full rounded-2xl p-3.5 text-left border flex items-center justify-between gap-4 transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#8B5CF6]/20 border-[#8B5CF6]'
                          : 'bg-[#070617]/80 border-white/10 hover:border-white/30'
                      }`}
                    >
                      <div>
                        <span className="block font-display font-semibold text-sm text-white">
                          {acc.label}
                        </span>
                        <span className="block text-xs text-[#A5A3C7] mt-0.5">
                          {acc.description}
                        </span>
                      </div>
                      <span className="font-mono-tabular text-xs font-bold text-[#C4B5FD] shrink-0">
                        {acc.priceDelta === 0
                          ? t('Included')
                          : `+${acc.priceDelta} $`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity + Action Buttons */}
            <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex items-center justify-between sm:justify-start gap-3 rounded-full bg-[#070617] border border-white/15 px-3 py-2">
                <button
                  type="button"
                  aria-label={t('Decrease quantity')}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-full bg-white/8 hover:bg-white/15 flex items-center justify-center text-white cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono-tabular font-bold text-sm text-white w-6 text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label={t('Increase quantity')}
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-8 h-8 rounded-full bg-white/8 hover:bg-white/15 flex items-center justify-center text-white cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  addToCart(
                    localized,
                    activeDuration.id,
                    activeAccount.id,
                    quantity
                  )
                }
                className="flex-1 rounded-full bg-[#191442] hover:bg-[#231D5B] border border-[#8B5CF6]/55 py-3 px-5 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ShoppingCart className="w-4 h-4 text-[#C4B5FD]" />
                <span>{t('Add to cart')}</span>
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                className="flex-1 nexora-btn-primary rounded-full py-3 px-5 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>{t('Buy now')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Trust Footer inside Purchase Module */}
            <div className="mt-6 pt-5 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#A5A3C7]">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                <span>{localized.deliverySpeed}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
                <span>{localized.warranty}</span>
              </div>
              <div className="flex items-center gap-2">
                <Headphones className="w-4 h-4 text-[#38BDF8] shrink-0" />
                <span>{t('24/7 support included')}</span>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-[#070617]/80 border border-[#F59E0B]/30 p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <BinanceUsdtEmblem compact />
                <span className="text-xs text-white/90">
                  {t('Payment accepted in')} <strong>$ (BEP20 · BSC)</strong>{' '}
                  <strong className="text-[#F59E0B]">{t('via BINANCE')}</strong>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        <section className="mt-14 pt-10 border-t border-white/10">
          <div className="flex items-center justify-between gap-4 mb-6">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-white">
              {t('Similar Subscriptions')}
            </h2>
            <Link
              href="/boutique"
              className="text-xs sm:text-sm font-medium text-[#C4B5FD] hover:text-white inline-flex items-center gap-1"
            >
              <span>{t('View all')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} showCategorySubtitle />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

function ProductDetailLoader({ initialSlug }: { initialSlug?: string }) {
  const params = useParams<{ slug: string }>();
  const slug = initialSlug ?? params?.slug;
  const { products, isHydrated } = useStore();
  const { t } = useLanguage();

  const product = useMemo(
    () => products.find((p) => p.slug === slug),
    [products, slug]
  );

  if (!product && !isHydrated) {
    return <ProductDetailFallback />;
  }

  if (!product) {
    return (
      <main className="flex-1 bg-[#070617] py-20 px-4 text-center">
        <h1 className="font-display font-bold text-2xl text-white">
          {t('Subscription not found')}
        </h1>
        <p className="mt-2 text-sm text-[#A5A3C7]">
          {t('This product is no longer available or the link is incorrect.')}
        </p>
        <Link
          href="/boutique"
          className="mt-6 inline-flex items-center gap-2 rounded-full nexora-btn-primary px-6 py-3 text-sm font-semibold text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('Back to shop')}</span>
        </Link>
      </main>
    );
  }

  return <ProductDetailContent key={product.id} product={product} />;
}

function ProductDetailFallback() {
  const { t } = useLanguage();
  return (
    <main className="flex-1 bg-[#070617] py-20 px-4 text-center text-sm text-[#A5A3C7]">
      {t('Loading subscription...')}
    </main>
  );
}

export function ProductDetailClient({ slug }: { slug?: string }) {
  return (
    <Suspense fallback={<ProductDetailFallback />}>
      <ProductDetailLoader initialSlug={slug} />
    </Suspense>
  );
}
