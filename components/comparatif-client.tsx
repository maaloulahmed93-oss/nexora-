'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  Film,
  Flame,
  Layers,
  ShieldCheck,
  Sparkles,
  Star,
  Tv,
  Zap,
} from 'lucide-react';
import { NexoraMark } from '@/components/brand-artwork';
import { useLanguage } from '@/context/language-context';
import { useStore } from '@/context/store-context';

type UseCaseFilter = 'all' | 'value' | 'sports' | 'vod' | 'family';

interface ComparisonRowMeta {
  slug: string;
  focusTag: UseCaseFilter[];
  resolution: string;
  bestForKey: string;
  protocol: string;
}

const PLAN_META: Record<string, ComparisonRowMeta> = {
  'matador-pro-iptv': {
    slug: 'matador-pro-iptv',
    focusTag: ['value', 'sports'],
    resolution: '4K / Full HD',
    bestForKey: 'Best $10 Value & Stability',
    protocol: 'Xtream / M3U',
  },
  'mmtv-iptv': {
    slug: 'mmtv-iptv',
    focusTag: ['value', 'sports'],
    resolution: '4K / Full HD',
    bestForKey: 'Best $10 Sports & Arab/EU',
    protocol: 'Xtream / M3U',
  },
  'mi-star-iptv': {
    slug: 'mi-star-iptv',
    focusTag: ['value', 'vod'],
    resolution: '4K / Full HD',
    bestForKey: 'Best for Xiaomi Mi Box & Android TV',
    protocol: 'Xtream / M3U',
  },
  'xstream-iptv': {
    slug: 'xstream-iptv',
    focusTag: ['value', 'vod'],
    resolution: '4K / Full HD',
    bestForKey: 'Best Pure Xtream API & EPG',
    protocol: 'Xtream Codes API',
  },
  'sonic-tv': {
    slug: 'sonic-tv',
    focusTag: ['vod', 'family'],
    resolution: '4K / FHD',
    bestForKey: 'Fast Anti-Freeze Zapping',
    protocol: 'Xtream / M3U',
  },
  'movietop-iptv': {
    slug: 'movietop-iptv',
    focusTag: ['vod', 'family'],
    resolution: '4K HDR / UHD',
    bestForKey: 'Best for Movies & Cinema VOD',
    protocol: 'Xtream / M3U / App',
  },
  'smartx2-4k-ultra-hd': {
    slug: 'smartx2-4k-ultra-hd',
    focusTag: ['vod', 'family'],
    resolution: '4K Ultra HD',
    bestForKey: 'Best 4K Smart TV App Experience',
    protocol: 'SmartX2 App / Xtream',
  },
  'shark-iptv-4k': {
    slug: 'shark-iptv-4k',
    focusTag: ['sports', 'vod'],
    resolution: '4K UHD 60fps',
    bestForKey: 'Best for Live Sports 4K (beIN, Sky)',
    protocol: 'Xtream / M3U / MAG',
  },
  'alpha-acs-iptv': {
    slug: 'alpha-acs-iptv',
    focusTag: ['family', 'sports'],
    resolution: '4K / Full HD',
    bestForKey: 'All-in-One Maghreb + Shahid + Education',
    protocol: 'Activation Code / App',
  },
};

const COMPARE_FAQS = [
  {
    q: 'Which $10 IPTV subscription should I choose first?',
    a: 'Matador Pro ($10), MMTV ($10), and Mi Star IPTV ($10) all offer full 12-month coverage. Choose MMTV for Arab/EU sports, Matador Pro for all-around Anti-Freeze channels, and Mi Star IPTV if you stream primarily on a Xiaomi Mi Box or Android TV.',
  },
  {
    q: 'What is the difference between Shark IPTV 4K ($18) and MovieTop IPTV ($13)?',
    a: 'Shark IPTV 4K ($18) is engineered for high-bitrate 60fps live sports (beIN SPORTS, Sky, CANAL+) with dedicated anti-buffering routing, while MovieTop IPTV ($13) focuses on massive 4K HDR movies, TV series VOD libraries, and multi-language subtitles.',
  },
  {
    q: 'Why does Alpha ACs ($26) cost more than standard IPTV plans?',
    a: 'Alpha ACs ($26 / 12 months) bundles live TV channels, Shahid VIP access, Diwan Sport, and exclusive Tunisian educational resources in one unified subscription—making it ideal for Maghreb families.',
  },
  {
    q: 'Do all 9 plans support 2 simultaneous devices?',
    a: 'Yes. Every subscription starts with a 1-connection 12-month plan ($10 to $26) and includes an optional 2-simultaneous-connections upgrade directly on its product page before checkout.',
  },
];

export function ComparatifClient() {
  const { products, paymentConfig } = useStore();
  const { t, localizeProduct } = useLanguage();
  const brandName = (paymentConfig.siteName || 'Maxxstram').trim() || 'Maxxstram';

  const [activeFilter, setActiveFilter] = useState<UseCaseFilter>('all');
  const [openFaq, setOpenFaq] = useState<number>(0);

  const localizedProducts = useMemo(
    () => products.map((p) => localizeProduct(p)),
    [products, localizeProduct]
  );

  const filteredProducts = useMemo(() => {
    const sorted = [...localizedProducts].sort(
      (a, b) => a.startingPriceUsdt - b.startingPriceUsdt
    );
    if (activeFilter === 'all') return sorted;
    return sorted.filter((p) =>
      PLAN_META[p.slug]?.focusTag.includes(activeFilter)
    );
  }, [localizedProducts, activeFilter]);

  const useCaseCards = [
    {
      badge: t('Best $10 Budget Pick'),
      title: 'Matador Pro · MMTV · Mi Star',
      price: '10 $ / 12 Mo',
      desc: t(
        'Full 12-month 4K/FHD servers starting at $10 with Xtream Codes & M3U access.'
      ),
      href: '/produit/matador-pro-iptv',
      icon: Flame,
      accent: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/35',
    },
    {
      badge: t('Best for Live Sports 4K'),
      title: 'Shark IPTV 4K',
      price: '18 $ / 12 Mo',
      desc: t(
        'High-bitrate 60fps sports channels (beIN, Sky, CANAL+) with Anti-Freeze routing.'
      ),
      href: '/produit/shark-iptv-4k',
      icon: Zap,
      accent: 'from-cyan-500/20 to-blue-500/10 border-cyan-500/35',
    },
    {
      badge: t('Best for Movies & Series VOD'),
      title: 'MovieTop IPTV & SmartX2 4K',
      price: '13 $ – 16 $',
      desc: t(
        'Massive regularly updated 4K HDR cinema & series catalogs with multi-audio.'
      ),
      href: '/produit/movietop-iptv',
      icon: Film,
      accent: 'from-violet-500/20 to-purple-500/10 border-violet-500/35',
    },
    {
      badge: t('Best All-in-One Maghreb Pack'),
      title: 'Alpha ACs',
      price: '26 $ / 12 Mo',
      desc: t(
        'Includes Live TV, Shahid, Diwan Sport & Tunisian educational platforms in one account.'
      ),
      href: '/produit/alpha-acs-iptv',
      icon: Award,
      accent: 'from-amber-500/20 to-orange-500/10 border-amber-500/35',
    },
  ];

  const filterTabs: { id: UseCaseFilter; label: string }[] = [
    { id: 'all', label: t('All 9 Plans ($10–$26)') },
    { id: 'value', label: t('Best Value ($10–$11)') },
    { id: 'sports', label: t('Live Sports 4K') },
    { id: 'vod', label: t('Movies & 4K VOD') },
    { id: 'family', label: t('Family & Smart TV') },
  ];

  return (
    <main className="flex-1 bg-[#070617] py-10 lg:py-12 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-full bg-[radial-gradient(closest-side,rgba(139,92,246,0.2),transparent)]"
      />

      <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Breadcrumb */}
        <nav aria-label={t('Breadcrumb')} className="flex items-center gap-2 text-xs text-[#A5A3C7]">
          <Link href="/" className="hover:text-white transition-colors">
            {t('Home')}
          </Link>
          <span>/</span>
          <Link href="/boutique" className="hover:text-white transition-colors">
            {t('Shop')}
          </Link>
          <span>/</span>
          <span className="text-white font-medium">{t('IPTV Comparison')}</span>
        </nav>

        {/* Hero Header */}
        <header className="rounded-3xl nexora-glass border border-white/10 p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2.5 mb-3">
                <NexoraMark size="sm" />
                <span className="text-xs font-semibold uppercase tracking-wider text-[#C4B5FD]">
                  {t('2026 Buyer Guide & Matrix')} · {brandName}
                </span>
              </div>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.1] text-white tracking-tight">
                {t('Compare All 9 Annual 12-Month IPTV Plans ($10–$26)')}
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[#D1CFE8] leading-relaxed">
                {t(
                  'Compare 1-device and 2-device annual pricing, 4K sports vs VOD focus, Xtream Codes / M3U compatibility, and instant renewal options across every plan in the Maxxstram catalog.'
                ).replace(/Maxxstram/g, brandName)}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/guide"
                className="inline-flex items-center gap-2 rounded-full bg-white/8 hover:bg-white/15 border border-white/15 px-5 py-2.5 text-xs font-semibold text-white transition-colors"
              >
                <Tv className="w-4 h-4 text-[#06B6DA]" />
                <span>{t('Setup & Compatibility Guide')}</span>
              </Link>
              <Link
                href="/boutique"
                className="inline-flex items-center gap-2 rounded-full nexora-btn-primary px-5 py-2.5 text-xs font-semibold text-white"
              >
                <span>{t('Browse Full Shop')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </header>

        {/* Top Picks by Use Case */}
        <section aria-labelledby="best-picks-heading" className="space-y-4">
          <div>
            <h2
              id="best-picks-heading"
              className="font-display font-bold text-xl sm:text-2xl text-white flex items-center gap-2"
            >
              <Sparkles className="w-5 h-5 text-[#8B5CF6]" />
              <span>{t('Quick Recommendations by Use Case')}</span>
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#A5A3C7]">
              {t(
                'Direct picks based on your viewing priority: budget $10 annual value, 60fps sports, 4K cinema VOD, or all-in-one Maghreb & family content.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {useCaseCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.title}
                  href={card.href}
                  className={`rounded-2xl bg-gradient-to-br ${card.accent} border p-5 flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-all`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#C4B5FD]">
                        {card.badge}
                      </span>
                      <Icon className="w-4 h-4 text-white/85 shrink-0" />
                    </div>
                    <h3 className="mt-2 font-display font-extrabold text-base text-white">
                      {card.title}
                    </h3>
                    <p className="mt-1 font-mono-tabular text-xs font-bold text-[#67E8F9]">
                      {card.price}
                    </p>
                    <p className="mt-2 text-xs text-[#D1CFE8] leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                    <span>{t('View plan details')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Interactive Comparison Matrix */}
        <section
          id="compare-matrix"
          aria-labelledby="matrix-heading"
          className="rounded-3xl nexora-glass border border-white/10 p-6 sm:p-7 space-y-5"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2
                id="matrix-heading"
                className="font-display font-bold text-xl sm:text-2xl text-white flex items-center gap-2"
              >
                <Layers className="w-5 h-5 text-[#06B6DA]" />
                <span>{t('Side-by-Side 12-Month IPTV Specification Matrix')}</span>
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#A5A3C7]">
                {t(
                  'All prices are annual (12 full months) in $ (USD), payable via Binance Pay or BEP20 (BSC) with 24h max verification.'
                )}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {filterTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    activeFilter === tab.id
                      ? 'nexora-btn-primary text-white'
                      : 'bg-[#0D0B24] border border-white/10 text-[#A5A3C7] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-[#A5A3C7]">
                  <th scope="col" className="py-3 pr-4 font-semibold">
                    {t('Subscription')}
                  </th>
                  <th scope="col" className="py-3 px-3 font-semibold">
                    {t('1 Screen (12 Mo)')}
                  </th>
                  <th scope="col" className="py-3 px-3 font-semibold">
                    {t('2 Screens (12 Mo)')}
                  </th>
                  <th scope="col" className="py-3 px-3 font-semibold">
                    {t('Best Use Case')}
                  </th>
                  <th scope="col" className="py-3 px-3 font-semibold">
                    {t('Quality')}
                  </th>
                  <th scope="col" className="py-3 px-3 font-semibold">
                    {t('Access Format')}
                  </th>
                  <th scope="col" className="py-3 px-3 font-semibold">
                    {t('Rating')}
                  </th>
                  <th scope="col" className="py-3 pl-3 font-semibold text-right">
                    {t('Order')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {filteredProducts.map((p) => {
                  const meta = PLAN_META[p.slug];
                  const twoDevice = p.accountTypes.find(
                    (a) => a.id === '2-devices'
                  );
                  const twoPrice = twoDevice
                    ? p.startingPriceUsdt + twoDevice.priceDelta
                    : null;

                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-3.5 pr-4 whitespace-nowrap">
                        <Link
                          href={`/produit/${p.slug}`}
                          className="font-display font-bold text-white hover:text-[#C4B5FD] transition-colors"
                        >
                          {p.name}
                        </Link>
                      </td>
                      <td className="py-3.5 px-3 font-mono-tabular font-bold text-emerald-300 whitespace-nowrap">
                        {p.startingPriceUsdt} $
                      </td>
                      <td className="py-3.5 px-3 font-mono-tabular text-[#D1CFE8] whitespace-nowrap">
                        {twoPrice !== null ? `${twoPrice} $` : '—'}
                      </td>
                      <td className="py-3.5 px-3 text-[#D1CFE8]">
                        {meta ? t(meta.bestForKey) : p.shortTagline}
                      </td>
                      <td className="py-3.5 px-3 text-[#C4B5FD] whitespace-nowrap">
                        {meta?.resolution || '4K / Full HD'}
                      </td>
                      <td className="py-3.5 px-3 text-[#A5A3C7] whitespace-nowrap">
                        {meta?.protocol || 'Xtream / M3U'}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-amber-300 font-mono-tabular font-semibold">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>
                            {p.rating} ({p.reviewsCount})
                          </span>
                        </span>
                      </td>
                      <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                        <Link
                          href={`/produit/${p.slug}`}
                          className="inline-flex items-center gap-1 rounded-full bg-[#8B5CF6]/20 hover:bg-[#8B5CF6]/40 border border-[#8B5CF6]/45 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors"
                        >
                          <span>{t('Select')}</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-emerald-100">
              <ShieldCheck className="w-5 h-5 text-[#10B981] shrink-0" />
              <span>
                {t(
                  'Every 12-month subscription includes a full-year warranty, Anti-Freeze servers, 24h max verification, and direct renewal inside your Client Area.'
                )}
              </span>
            </div>
            <Link
              href="/guide"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#67E8F9] hover:text-white underline underline-offset-4"
            >
              <span>{t('Read compatibility & setup guide')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>

        {/* Detailed Breakdown Cards */}
        <section aria-labelledby="breakdown-heading" className="space-y-4">
          <h2
            id="breakdown-heading"
            className="font-display font-bold text-xl sm:text-2xl text-white"
          >
            {t('Detailed Plan Breakdown')}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProducts.map((p) => (
              <article
                key={p.id}
                className="rounded-2xl bg-[#0D0B24] border border-white/10 p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-semibold text-[#C4B5FD]">
                        {p.categoryLabel}
                      </span>
                      <h3 className="mt-0.5 font-display font-bold text-lg text-white">
                        {p.name}
                      </h3>
                    </div>
                    <span className="font-mono-tabular font-extrabold text-base text-emerald-300 whitespace-nowrap">
                      {p.startingPriceUsdt} $
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#A5A3C7] leading-relaxed">
                    {p.description}
                  </p>
                  <ul className="mt-3 space-y-1.5">
                    {p.features.slice(0, 4).map((feat, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-xs text-[#D1CFE8]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/produit/${p.slug}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full nexora-btn-primary px-4 py-2 text-xs font-semibold text-white"
                >
                  <span>{t('Order {name}', { name: p.name })}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </article>
            ))}
          </div>
        </section>

        {/* Comparison FAQ (SSR accessible for AEO) */}
        <section
          id="faq"
          aria-labelledby="compare-faq-heading"
          className="max-w-4xl mx-auto space-y-4"
        >
          <h2
            id="compare-faq-heading"
            className="font-display font-bold text-2xl text-white text-center"
          >
            {t('Comparison & Buying Questions')}
          </h2>

          <div className="space-y-3">
            {COMPARE_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`rounded-2xl border transition-colors ${
                    isOpen
                      ? 'bg-[#120F31] border-[#8B5CF6]/55'
                      : 'bg-[#0D0B24] border-white/10'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-display font-semibold text-sm sm:text-base text-white">
                      {t(item.q)}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#C4B5FD] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <div
                    className={
                      isOpen
                        ? 'px-5 pb-4 text-xs sm:text-sm text-[#D1CFE8] leading-relaxed'
                        : 'hidden'
                    }
                  >
                    {t(item.a)}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
