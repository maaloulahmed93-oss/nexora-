'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  RotateCcw,
  Star,
} from 'lucide-react';
import { CATEGORIES, ProductCategory } from '@/lib/data';
import { NexoraMark } from '@/components/brand-artwork';
import { ProductCard } from '@/components/product-card';
import { useLanguage } from '@/context/language-context';
import { useStore } from '@/context/store-context';

type SortOption = 'popular' | 'price-asc' | 'price-desc' | 'rating';

function BoutiqueContent({
  initialCat,
  initialQuery,
}: {
  initialCat: ProductCategory | null;
  initialQuery: string;
}) {
  const { products, paymentConfig } = useStore();
  const { t, tStatus, localizeProduct } = useLanguage();
  const brandName = (paymentConfig.siteName || 'Maxxstram').trim() || 'Maxxstram';

  const sliderMax = useMemo(
    () => Math.max(20, ...products.map((p) => p.startingPriceUsdt)),
    [products]
  );

  const [selectedCategory, setSelectedCategory] = useState<'all' | ProductCategory>(
    initialCat && CATEGORIES.some((c) => c.id === initialCat)
      ? initialCat
      : 'all'
  );
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('popular');

  const effectiveMaxPrice =
    maxPrice === null ? sliderMax : Math.min(Math.max(maxPrice, 5), sliderMax);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((raw) => {
        const p = localizeProduct(raw);
        return (
          p.name.toLowerCase().includes(q) ||
          p.shortTagline.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
        );
      });
    }

    list = list.filter((p) => p.startingPriceUsdt <= effectiveMaxPrice);

    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.startingPriceUsdt - b.startingPriceUsdt);
        break;
      case 'price-desc':
        list.sort((a, b) => b.startingPriceUsdt - a.startingPriceUsdt);
        break;
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      default:
        list.sort((a, b) => Number(b.isPopularHome) - Number(a.isPopularHome));
    }

    return list;
  }, [products, selectedCategory, searchQuery, effectiveMaxPrice, sortBy, localizeProduct]);

  const resetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setMaxPrice(sliderMax);
    setSortBy('popular');
  };

  return (
    <main className="flex-1 bg-[#070617] py-10 lg:py-12 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/3 w-[500px] h-[300px] rounded-full bg-[radial-gradient(closest-side,rgba(139,92,246,0.18),transparent)]"
      />

      <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <NexoraMark size="sm" />
              <p className="text-xs font-semibold text-[#C4B5FD] uppercase tracking-wider">
                {t('NEXORA Digital Catalog').replace(/NEXORA/g, brandName)}
              </p>
            </div>
            <h1 className="mt-1 font-display font-extrabold text-3xl sm:text-4xl text-white tracking-tight">
              {t('Subscriptions Shop')}
            </h1>
            <p className="mt-2 text-sm text-[#A5A3C7] max-w-2xl">
              {t(
                'Choose your favorite platform on a 12-Month plan with account renewal included and secure $ payment via Binance.'
              )}
            </p>
          </div>
          <p className="font-mono-tabular text-xs text-[#A5A3C7]">
            {filteredProducts.length > 1
              ? t('{count} subscriptions available', {
                  count: filteredProducts.length,
                })
              : t('{count} subscription available', {
                  count: filteredProducts.length,
                })}
          </p>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="mt-6 rounded-2xl nexora-glass border border-white/10 p-4 space-y-4">
          {/* Categories */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'nexora-btn-primary text-white'
                      : 'bg-[#0D0B24] border border-white/10 text-[#A5A3C7] hover:text-white hover:border-[#8B5CF6]/45'
                  }`}
                >
                  {tStatus(cat.label)}
                </button>
              );
            })}
          </div>

          {/* Search, Price Filter, Sort */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-[#A5A3C7] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t(
                  'Search MovieTop IPTV, Shark IPTV 4K, Alpha ACs, Sonic TV...'
                )}
                className="w-full rounded-xl bg-[#070617]/90 border border-white/15 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#A5A3C7]/70 focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>

            <div className="md:col-span-4 flex items-center gap-3 rounded-xl bg-[#070617]/90 border border-white/15 px-3.5 py-2">
              <SlidersHorizontal className="w-4 h-4 text-[#8B5CF6] shrink-0" />
              <div className="flex-1 flex items-center justify-between gap-3">
                <span className="text-xs text-[#A5A3C7] whitespace-nowrap">
                  {t('Max price:')}
                </span>
                <input
                  type="range"
                  min={5}
                  max={sliderMax}
                  step={1}
                  value={effectiveMaxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  aria-label={t('Max price:')}
                  className="w-full accent-[#8B5CF6] cursor-pointer"
                />
                <span className="font-mono-tabular text-xs font-bold text-white whitespace-nowrap">
                  {effectiveMaxPrice} $
                </span>
              </div>
            </div>

            <div className="md:col-span-3 relative">
              <ArrowUpDown className="w-4 h-4 text-[#8B5CF6] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label={t('Sort subscriptions')}
                className="w-full appearance-none rounded-xl bg-[#070617]/90 border border-white/15 pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#8B5CF6] cursor-pointer"
              >
                <option value="popular">{t('Most popular')}</option>
                <option value="price-asc">{t('Price: low to high')}</option>
                <option value="price-desc">{t('Price: high to low')}</option>
                <option value="rating">{t('Top rated')}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <section aria-labelledby="boutique-grid-heading">
          <h2 id="boutique-grid-heading" className="sr-only">
            {t('All 12-Month Plans')}
          </h2>
          {filteredProducts.length === 0 ? (
            <div className="mt-10 rounded-3xl bg-[#0D0B24] border border-white/10 p-12 text-center">
              <p className="font-display font-bold text-lg text-white">
                {t('No subscription matches your filters')}
              </p>
              <p className="mt-1.5 text-sm text-[#A5A3C7]">
                {t('Try expanding your budget or resetting categories.')}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex items-center gap-2 rounded-full nexora-btn-primary px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t('Reset filters')}</span>
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  showCategorySubtitle
                />
              ))}
            </div>
          )}
        </section>

        {/* Semantic Comparison Table (AEO & GEO) */}
        <section
          aria-labelledby="boutique-compare-heading"
          className="mt-12 rounded-3xl nexora-glass border border-white/10 p-6 sm:p-7"
        >
          <div className="mb-5">
            <h2
              id="boutique-compare-heading"
              className="font-display font-bold text-xl sm:text-2xl text-white"
            >
              {t('Compare 12-Month IPTV Plans at a Glance')}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#A5A3C7]">
              {t(
                'Quickly compare pricing, video quality, channels, and compatibility across all 9 annual subscriptions.'
              )}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-[#A5A3C7]">
                  <th scope="col" className="py-3 pr-4 font-semibold">
                    {t('Subscription')}
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    {t('Category / Focus')}
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    {t('12-Month Price')}
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    {t('2-Device Option')}
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    {t('Rating')}
                  </th>
                  <th scope="col" className="py-3 pl-4 font-semibold text-right">
                    {t('Action')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {products.map((raw) => {
                  const p = localizeProduct(raw);
                  const twoDevice = p.accountTypes.find(
                    (a) => a.id === '2-devices'
                  );
                  const twoDevicePrice = twoDevice
                    ? p.startingPriceUsdt + twoDevice.priceDelta
                    : null;
                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-3.5 pr-4 font-display font-bold text-white whitespace-nowrap">
                        <Link
                          href={`/produit/${p.slug}`}
                          className="hover:text-[#C4B5FD] transition-colors"
                        >
                          {p.name}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4 text-[#C7C5E2]">
                        {p.shortTagline}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular font-bold text-white whitespace-nowrap">
                        {p.startingPriceUsdt} $
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-[#D1CFE8] whitespace-nowrap">
                        {twoDevicePrice !== null ? `${twoDevicePrice} $` : '—'}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-amber-300 font-mono-tabular font-semibold">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{p.rating}</span>
                        </span>
                      </td>
                      <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                        <Link
                          href={`/produit/${p.slug}`}
                          className="inline-flex items-center rounded-full bg-[#8B5CF6]/20 hover:bg-[#8B5CF6]/40 border border-[#8B5CF6]/45 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors"
                        >
                          {t('View plan')}
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}

function BoutiqueWrapper() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get('categorie') as ProductCategory | null;
  const initialQuery = searchParams.get('q') ?? '';
  return (
    <BoutiqueContent
      key={`${initialCat ?? 'all'}__${initialQuery}`}
      initialCat={initialCat}
      initialQuery={initialQuery}
    />
  );
}

function BoutiqueFallback() {
  const { t } = useLanguage();
  const { paymentConfig } = useStore();
  const brandName = (paymentConfig.siteName || 'Maxxstram').trim() || 'Maxxstram';
  return (
    <main className="flex-1 bg-[#070617] py-14 text-center text-sm text-[#A5A3C7]">
      {t('Loading NEXORA catalog...').replace(/\bNEXORA\b/g, brandName)}
    </main>
  );
}

export function BoutiqueClient() {
  return (
    <Suspense fallback={<BoutiqueFallback />}>
      <BoutiqueWrapper />
    </Suspense>
  );
}
