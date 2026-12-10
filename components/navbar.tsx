'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ChevronDown,
  Home,
  Menu,
  Search,
  ShoppingCart,
  User,
  X,
  ArrowRight,
  LogOut,
  MessageSquareWarning,
  Package,
  Sparkles,
  Tv,
} from 'lucide-react';
import { NexoraMark, BrandArtwork } from '@/components/brand-artwork';
import { LanguageSwitcher } from '@/components/language-switcher';
import { useLanguage } from '@/context/language-context';
import { useStore } from '@/context/store-context';
import { CATEGORIES } from '@/lib/data';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    products,
    cartCount,
    isSearchOpen,
    setIsSearchOpen,
    toastMessage,
    user,
    logoutUser,
    paymentConfig,
  } = useStore();

  const { t, tStatus, localizeProduct, isAdminRoute } = useLanguage();

  const [boutiqueOpen, setBoutiqueOpen] = useState(false);
  const [accountOpenPath, setAccountOpenPath] = useState<string | null>(null);
  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const accountOpen = accountOpenPath === pathname;
  const mobileMenuOpen = mobileMenuPath === pathname;

  const filteredSearch = useMemo(() => {
    if (!isSearchOpen) return [];
    const localizedProducts = products.map((p) => localizeProduct(p));
    if (!searchQuery.trim()) {
      return localizedProducts.slice(0, 5);
    }
    const q = searchQuery.toLowerCase();
    return localizedProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortTagline.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q)
    );
  }, [isSearchOpen, products, localizeProduct, searchQuery]);

  const isHome = pathname === '/';
  const isBoutique = Boolean(
    pathname?.startsWith('/boutique') || pathname?.startsWith('/produit')
  );
  const isComparatif = pathname?.startsWith('/comparatif');
  const isGuide = pathname?.startsWith('/guide');

  const brandName = (paymentConfig.siteName || 'Maxxstram').trim() || 'Maxxstram';
  const brandTagline =
    (paymentConfig.siteTagline || 'IPTV Store').trim() ||
    'IPTV Store';

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#070617]/95 backdrop-blur-xl border-b border-white/10 overflow-x-hidden">
        <div className="max-w-[1380px] mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Dynamic Brand Logo + Name & Subtitle */}
          <Link
            href="/"
            className="flex items-center gap-2 sm:gap-3 shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] rounded-xl"
          >
            <NexoraMark size="sm" className="sm:w-auto sm:h-auto" />
            <div className="hidden xs:flex flex-col leading-none">
              <span className="font-display font-extrabold text-base sm:text-xl tracking-[0.04em] text-white">
                {brandName}
              </span>
              <span className="hidden sm:block mt-0.5 text-[10px] font-medium tracking-[0.14em] text-[#A5A3C7] whitespace-nowrap">
                — {brandTagline} —
              </span>
            </div>
          </Link>

          {/* Center: Navigation Links */}
          <nav
            aria-label={t('Main navigation')}
            className="hidden lg:flex items-center gap-2 text-sm font-medium"
          >
            <Link
              href="/"
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-200 whitespace-nowrap shrink-0 ${
                isHome
                  ? 'nexora-btn-primary text-white font-semibold'
                  : 'text-white/80 hover:text-white hover:bg-white/5'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>{t('Home')}</span>
            </Link>

            {/* Boutique Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setBoutiqueOpen(true)}
              onMouseLeave={() => setBoutiqueOpen(false)}
            >
              <button
                type="button"
                onClick={() => router.push('/boutique')}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isBoutique
                    ? 'bg-[#8B5CF6]/20 text-white border border-[#8B5CF6]/40 font-semibold'
                    : 'text-white/80 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>{t('Shop')}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    boutiqueOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {boutiqueOpen && (
                <div className="absolute left-0 top-full pt-2 w-60 z-50">
                  <div className="rounded-2xl nexora-glass border border-white/15 p-2 shadow-2xl">
                    {CATEGORIES.map((cat) => (
                      <Link
                        key={cat.id}
                        href={
                          cat.id === 'all'
                            ? '/boutique'
                            : `/boutique?categorie=${cat.id}`
                        }
                        className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium text-white/85 hover:text-white hover:bg-[#8B5CF6]/20 transition-colors"
                      >
                        <span>{tStatus(cat.label)}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#8B5CF6]" />
                      </Link>
                    ))}
                    <div className="my-1 border-t border-white/10" />
                    <Link
                      href="/comparatif"
                      className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium text-[#67E8F9] hover:text-white hover:bg-[#06B6DA]/15 transition-colors"
                    >
                      <span>{t('Compare All 9 Plans')}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#06B6DA]" />
                    </Link>
                    <Link
                      href="/guide"
                      className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium text-[#C4B5FD] hover:text-white hover:bg-[#8B5CF6]/20 transition-colors"
                    >
                      <span>{t('Setup Guide')}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#8B5CF6]" />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/comparatif"
              className={`px-3.5 py-2 rounded-full transition-colors whitespace-nowrap shrink-0 ${
                isComparatif
                  ? 'bg-[#8B5CF6]/20 text-white border border-[#8B5CF6]/40 font-semibold'
                  : 'text-white/80 hover:text-white hover:bg-white/5'
              }`}
            >
              {t('Compare')}
            </Link>
            <Link
              href="/guide"
              className={`px-3.5 py-2 rounded-full transition-colors whitespace-nowrap shrink-0 ${
                isGuide
                  ? 'bg-[#8B5CF6]/20 text-white border border-[#8B5CF6]/40 font-semibold'
                  : 'text-white/80 hover:text-white hover:bg-white/5'
              }`}
            >
              {t('Guide')}
            </Link>
            <Link
              href="/#apropos"
              className="px-3.5 py-2 rounded-full text-white/80 hover:text-white hover:bg-white/5 transition-colors whitespace-nowrap shrink-0"
            >
              {t('About')}
            </Link>
            <Link
              href="/#faq"
              className="px-3.5 py-2 rounded-full text-white/80 hover:text-white hover:bg-white/5 transition-colors whitespace-nowrap shrink-0"
            >
              {t('FAQ')}
            </Link>
          </nav>

          {/* Right: Language Switcher, Search, Cart with Counter, Account */}
          <div className="flex items-center gap-1 sm:gap-1.5 md:gap-3 shrink-0">
            {!isAdminRoute && <LanguageSwitcher compact align="right" />}

            <button
              type="button"
              aria-label={t('Search a subscription')}
              onClick={() => setIsSearchOpen(true)}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/8 transition-colors cursor-pointer shrink-0"
            >
              <Search className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            </button>

            <span
              aria-hidden="true"
              className="hidden sm:block h-5 w-px bg-white/15"
            />

            <Link
              href="/panier"
              aria-label={t('Cart ({count})', { count: cartCount })}
              className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-white/85 hover:text-white hover:bg-white/8 transition-colors shrink-0"
            >
              <ShoppingCart className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] sm:min-w-[18px] sm:h-[18px] px-1 rounded-full bg-gradient-to-r from-[#EF4444] to-[#F59E0B] text-[9px] sm:text-[10px] font-bold text-white flex items-center justify-center shadow-[0_0_10px_rgba(239,68,68,0.6)] font-mono-tabular">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Account button */}
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => {
                  if (user) {
                    setAccountOpenPath((prev) =>
                      prev === pathname ? null : pathname
                    );
                  } else {
                    router.push('/compte');
                  }
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#8B5CF6]/20 hover:bg-[#8B5CF6]/35 border border-[#8B5CF6]/55 text-xs font-semibold text-white shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0"
              >
                <User className="w-3.5 h-3.5 text-[#C4B5FD]" />
                <span>{user ? user.name.split(' ')[0] : t('My Account')}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#C4B5FD]" />
              </button>

              {user && accountOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 rounded-2xl nexora-glass border border-white/15 p-2 shadow-2xl z-50">
                  <div className="px-3 py-2 border-b border-white/10 mb-1">
                    <p className="text-xs font-semibold text-white truncate">
                      {user.name}
                    </p>
                    <p className="text-[11px] text-[#A5A3C7] truncate">
                      {user.email}
                    </p>
                  </div>
                  <Link
                    href="/compte?tab=abonnements"
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-white/85 hover:text-white hover:bg-[#8B5CF6]/20"
                  >
                    <Tv className="w-3.5 h-3.5 text-[#8B5CF6]" />
                    <span>{t('My Subscriptions')}</span>
                  </Link>
                  <Link
                    href="/compte?tab=services"
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-white/85 hover:text-white hover:bg-[#8B5CF6]/20"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#06B6DA]" />
                    <span>{t('Other Services')}</span>
                  </Link>
                  <Link
                    href="/compte?tab=reclamations"
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-white/85 hover:text-white hover:bg-[#8B5CF6]/20"
                  >
                    <MessageSquareWarning className="w-3.5 h-3.5 text-amber-300" />
                    <span>{t('Complaints')}</span>
                  </Link>
                  <Link
                    href="/compte?tab=commandes"
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-white/85 hover:text-white hover:bg-[#8B5CF6]/20"
                  >
                    <Package className="w-3.5 h-3.5 text-[#8B5CF6]" />
                    <span>{t('My Orders')}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logoutUser();
                      setAccountOpenPath(null);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{t('Sign Out')}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Hamburger */}
            <button
              type="button"
              aria-label={t('Open menu')}
              onClick={() =>
                setMobileMenuPath((prev) =>
                  prev === pathname ? null : pathname
                )
              }
              className="lg:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-white/90 hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Slide-down Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-white/10 bg-[#0D0B24]/98 backdrop-blur-xl px-3 sm:px-4 py-3 sm:py-4 space-y-2 max-h-[calc(100vh-4rem)] overflow-y-auto">
            {!isAdminRoute && (
              <div className="pb-2">
                <LanguageSwitcher fullWidth align="left" />
              </div>
            )}
            <Link
              href="/"
              className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium text-white bg-[#8B5CF6]/20 border border-[#8B5CF6]/35"
            >
              <Home className="w-4 h-4 text-[#C4B5FD]" />
              <span>{t('Home')}</span>
            </Link>
            <Link
              href="/boutique"
              className="block px-4 py-2.5 rounded-xl text-sm font-medium text-white/85 hover:bg-white/5"
            >
              {t('Full Shop')}
            </Link>
            <Link
              href="/comparatif"
              className="block px-4 py-2.5 rounded-xl text-sm font-medium text-[#67E8F9] hover:bg-white/5"
            >
              {t('Compare All 9 Plans')}
            </Link>
            <Link
              href="/guide"
              className="block px-4 py-2.5 rounded-xl text-sm font-medium text-[#C4B5FD] hover:bg-white/5"
            >
              {t('Setup Guide')}
            </Link>
            <Link
              href="/#apropos"
              className="block px-4 py-2.5 rounded-xl text-sm font-medium text-white/85 hover:bg-white/5"
            >
              {t('About')}
            </Link>
            <Link
              href="/#faq"
              className="block px-4 py-2.5 rounded-xl text-sm font-medium text-white/85 hover:bg-white/5"
            >
              {t('FAQ')}
            </Link>
            <div className="pt-2 border-t border-white/10 flex items-center gap-2">
              <Link
                href="/compte"
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#8B5CF6]/25 border border-[#8B5CF6]/50 text-xs font-semibold text-white"
              >
                <User className="w-4 h-4" />
                <span>{user ? user.name : t('My Account')}</span>
              </Link>
              <Link
                href="/panier"
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-full nexora-btn-primary text-xs font-semibold text-white"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{t('Cart ({count})', { count: cartCount })}</span>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Search Overlay Modal */}
      {isSearchOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#070617]/80 backdrop-blur-md flex items-start justify-center pt-20 px-4"
          onClick={() => setIsSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl nexora-glass border border-[#8B5CF6]/40 p-4 shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-2.5 mb-2.5 border-b border-white/10">
              <div className="flex items-center gap-2.5 min-w-0">
                <NexoraMark size="sm" />
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-display font-bold text-sm text-white truncate">
                    {brandName}
                  </span>
                  <span className="text-[11px] text-[#A5A3C7] truncate hidden sm:inline">
                    · {brandTagline}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="p-1.5 rounded-lg text-[#A5A3C7] hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label={t('Close')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3 pb-3 border-b border-white/10">
              <Search className="w-5 h-5 text-[#8B5CF6] shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('Search MovieTop IPTV, Shark IPTV 4K, Alpha ACs, Sonic TV...')}
                className="w-full bg-transparent text-sm text-white placeholder:text-[#A5A3C7] focus:outline-none"
              />
            </div>

            <div className="mt-3 space-y-1.5 max-h-80 overflow-y-auto">
              {filteredSearch.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#A5A3C7]">
                  {t('No subscription found for "{query}".', { query: searchQuery })}
                </p>
              ) : (
                filteredSearch.map((p) => (
                  <Link
                    key={p.id}
                    href={`/produit/${p.slug}`}
                    onClick={() => setIsSearchOpen(false)}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-[#8B5CF6]/15 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-14 h-10 rounded-lg overflow-hidden border border-white/10 shrink-0">
                        <BrandArtwork
                          brand={p.brand}
                          variant="card"
                          imageUrl={p.imageUrl}
                          customTitle={p.customTitle ?? p.name}
                          customAccent={p.customAccent}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">
                          {p.name}
                        </p>
                        <p className="text-xs text-[#A5A3C7] truncate">
                          {p.shortTagline}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono-tabular text-sm font-bold text-[#C4B5FD] shrink-0">
                      {p.startingPriceUsdt} $
                    </span>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 right-5 z-50 flex items-center gap-2.5 rounded-full bg-[#120F31]/95 border border-[#8B5CF6]/55 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_12px_32px_rgba(139,92,246,0.4)] backdrop-blur-lg"
          style={{
            transform: 'translate3d(0, 0, 0)',
            WebkitTransform: 'translate3d(0, 0, 0)',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
        >
          <span className="w-2 h-2 rounded-full bg-[#10B981]" />
          <span>{toastMessage}</span>
          <Link
            href="/panier"
            className="ml-1 text-[#C4B5FD] hover:text-white underline underline-offset-2"
          >
            {t('View cart')}
          </Link>
        </div>
      )}
    </>
  );
}
