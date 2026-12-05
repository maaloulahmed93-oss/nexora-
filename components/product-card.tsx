'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  CalendarClock,
  Film,
  Flame,
  RefreshCw,
  ShoppingCart,
  Sparkles,
  Star,
  Tv,
} from 'lucide-react';
import { Product } from '@/lib/data';
import { BrandArtwork } from '@/components/brand-artwork';
import { useLanguage } from '@/context/language-context';
import { useStore } from '@/context/store-context';

function getTaglineIcon(product: Product) {
  switch (product.brand) {
    case 'movietop':
      return <Film className="w-3.5 h-3.5 text-amber-300" />;
    case 'alpha':
      return <Tv className="w-3.5 h-3.5 text-[#38BDF8]" />;
    case 'alpha-acs':
      return <Tv className="w-3.5 h-3.5 text-amber-300" />;
    case 'shark':
      return <Tv className="w-3.5 h-3.5 text-cyan-300" />;
    case 'sonic':
      return <Tv className="w-3.5 h-3.5 text-amber-300" />;
    case 'streamx2':
      return <Tv className="w-3.5 h-3.5 text-amber-300" />;
    case 'exstrem':
      return <Tv className="w-3.5 h-3.5 text-yellow-300" />;
    case 'smartx2':
    case 'smartx2-4k':
      return <Tv className="w-3.5 h-3.5 text-amber-300" />;
    case 'iptv':
      return <Tv className="w-3.5 h-3.5 text-[#38BDF8]" />;
    default:
      return <Sparkles className="w-3.5 h-3.5 text-cyan-400" />;
  }
}

export function ProductCard({
  product,
  showCategorySubtitle = false,
}: {
  product: Product;
  showCategorySubtitle?: boolean;
}) {
  const router = useRouter();
  const { addToCart } = useStore();
  const { t, tStatus, localizeProduct } = useLanguage();
  const localized = localizeProduct(product);
  const annualDuration = localized.durations[0] ?? {
    id: '12m',
    label: '12 Mois',
    months: 12,
    priceUsdt: localized.startingPriceUsdt,
  };
  const productHref = `/produit/${localized.slug}`;

  return (
    <article className="group relative flex flex-col rounded-2xl bg-[#110E2D]/90 border border-white/10 p-2.5 nexora-card-glow transition-all duration-200 hover:-translate-y-1">
      {/* Large Product Artwork */}
      <Link
        href={productHref}
        className="relative block w-full aspect-[16/10] rounded-xl overflow-hidden border border-white/10"
      >
        <BrandArtwork
          brand={localized.brand}
          variant="card"
          imageUrl={localized.imageUrl}
          customTitle={localized.customTitle ?? localized.name}
          customAccent={localized.customAccent}
        />

        {localized.badge && (
          <div className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#D97706] px-2.5 py-0.5 text-[11px] font-bold text-[#070617] shadow-[0_4px_12px_rgba(245,158,11,0.45)]">
            {localized.badge === 'Top' ? (
              <Flame className="w-3 h-3 fill-current" />
            ) : (
              <Star className="w-3 h-3 fill-current" />
            )}
            <span>{tStatus(localized.badge)}</span>
          </div>
        )}
      </Link>

      {/* Card Content */}
      <div className="flex-1 flex flex-col justify-between pt-3 px-1 pb-1">
        <div>
          {showCategorySubtitle && (
            <p className="text-[11px] font-medium text-[#A5A3C7] mb-0.5 truncate">
              {localized.categoryLabel}
            </p>
          )}
          <Link href={productHref} className="block">
            <h3 className="font-display font-bold text-sm text-white group-hover:text-[#C4B5FD] transition-colors truncate">
              {localized.name}
            </h3>
          </Link>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-[#A5A3C7]">
            {getTaglineIcon(localized)}
            <span className="truncate">{localized.shortTagline}</span>
          </div>

          {/* Annual Plan & Live Stock Indicator */}
          <div className="mt-3 rounded-xl bg-[#070617]/75 border border-white/10 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1 font-semibold text-white">
                <CalendarClock className="w-3.5 h-3.5 text-[#8B5CF6]" />
                <span>{t('Plan: 12 Months')}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                {t('Available')}
              </span>
            </div>
            <p className="text-[11px] text-[#C4B5FD] flex items-center gap-1.5">
              <RefreshCw className="w-3 h-3 text-[#06B6DA] shrink-0" />
              <span className="truncate">{t('Renewal from your account')}</span>
            </p>
          </div>
        </div>

        {/* Price + Action */}
        <div className="mt-3 pt-2.5 border-t border-white/8">
          <div className="flex items-baseline justify-between mb-2.5">
            <div>
              <span className="block text-[11px] text-[#A5A3C7]">
                {t('12-Month Subscription')}
              </span>
              <span className="font-mono-tabular font-bold text-lg text-white tracking-tight">
                {annualDuration.priceUsdt} $
              </span>
            </div>
            <Link
              href={productHref}
              className="text-[11px] font-medium text-[#A5A3C7] hover:text-white transition-colors whitespace-nowrap"
            >
              {t('View details')}
            </Link>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => router.push(`/checkout?product=${localized.id}`)}
              className="w-full nexora-btn-primary rounded-full py-2.5 px-3.5 text-xs font-semibold text-white flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer active:scale-[0.98] whitespace-nowrap"
            >
              <span>{t('Buy · 12 Months')}</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>

            <button
              type="button"
              onClick={() => addToCart(localized, annualDuration.id)}
              className="w-full rounded-full bg-[#191442] hover:bg-[#231D5B] border border-[#8B5CF6]/45 py-2 px-3.5 text-xs font-semibold text-[#C4B5FD] hover:text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-[0.98] whitespace-nowrap"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>{t('Add to cart')}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
