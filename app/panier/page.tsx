'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Minus,
  Plus,
  RefreshCw,
  ShoppingBag,
  Tag,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '@/context/language-context';
import { useStore } from '@/context/store-context';
import { BrandArtwork, BinanceUsdtEmblem } from '@/components/brand-artwork';

export default function CartPage() {
  const {
    isHydrated,
    cart,
    cartSubtotal,
    promoCode,
    discountAmount,
    cartTotal,
    applyPromoCode,
    updateQuantity,
    removeFromCart,
    clearCart,
    getProductById,
  } = useStore();
  const { t, tDynamic, localizeProduct } = useLanguage();

  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoFeedback, setPromoFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoFeedback(applyPromoCode(promoInput));
  };

  return (
    <main className="flex-1 bg-[#070617] py-10 lg:py-14 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/4 w-[420px] h-[280px] rounded-full bg-[#8B5CF6]/14 blur-[130px]"
      />

      <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <p className="text-xs font-semibold text-[#C4B5FD] uppercase tracking-wider">
              {t('Your Selection')}
            </p>
            <h1 className="mt-1 font-display font-extrabold text-3xl text-white">
              {t('Shopping Cart')}
            </h1>
          </div>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-medium text-rose-300 hover:text-rose-200 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t('Clear cart')}</span>
            </button>
          )}
        </div>

        {!isHydrated && cart.length === 0 ? (
          <div className="mt-10 rounded-3xl nexora-glass border border-white/10 p-12 text-center max-w-xl mx-auto text-sm text-[#A5A3C7]">
            {t('Shopping Cart')}...
          </div>
        ) : cart.length === 0 ? (
          <div className="mt-10 rounded-3xl nexora-glass border border-white/10 p-12 text-center max-w-xl mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-[#8B5CF6]/15 border border-[#8B5CF6]/40 flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-8 h-8 text-[#C4B5FD]" />
            </div>
            <h2 className="font-display font-bold text-xl text-white">
              {t('Your cart is empty')}
            </h2>
            <p className="mt-2 text-sm text-[#A5A3C7]">
              {t(
                'Discover our MovieTop IPTV, Shark IPTV 4K and Alpha ACs (12 Months) subscriptions at the best price.'
              )}
            </p>
            <Link
              href="/boutique"
              className="mt-6 inline-flex items-center gap-2 rounded-full nexora-btn-primary px-6 py-3 text-sm font-semibold text-white"
            >
              <span>{t('Discover the Shop')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-8 space-y-4">
              {cart.map((item) => {
                const rawProduct = getProductById(item.productId);
                if (!rawProduct) return null;
                const product = localizeProduct(rawProduct);
                const accLabel =
                  product.accountTypes.find((a) => a.id === item.accountTypeId)
                    ?.label ?? tDynamic(item.accountTypeLabel);

                return (
                  <div
                    key={item.key}
                    className="rounded-2xl bg-[#0D0B24] border border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <Link
                        href={`/produit/${product.slug}`}
                        className="w-24 h-16 rounded-xl overflow-hidden border border-white/10 shrink-0"
                      >
                        <BrandArtwork
                          brand={product.brand}
                          variant="card"
                          imageUrl={product.imageUrl}
                          customTitle={product.customTitle ?? product.name}
                          customAccent={product.customAccent}
                        />
                      </Link>
                      <div className="min-w-0">
                        <Link
                          href={`/produit/${product.slug}`}
                          className="font-display font-bold text-base text-white hover:text-[#C4B5FD] transition-colors block truncate"
                        >
                          {product.name}
                        </Link>
                        <p className="mt-0.5 text-xs text-[#A5A3C7]">
                          {accLabel}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2.5">
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#070617] border border-white/15 px-2.5 py-1 text-xs font-semibold text-white">
                            <CalendarClock className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
                            <span>{t('12 Months')}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#06B6DA]">
                            <RefreshCw className="w-3 h-3 shrink-0" />
                            <span>{t('Renewal included')}</span>
                          </span>
                          <span className="font-mono-tabular text-xs font-semibold text-[#C4B5FD]">
                            {t('{price} $ / 12 Months', {
                              price: item.unitPriceUsdt,
                            })}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-white/10">
                      <div className="flex items-center gap-2 rounded-full bg-[#070617] border border-white/15 px-2.5 py-1.5">
                        <button
                          type="button"
                          aria-label={t('Decrease quantity')}
                          onClick={() =>
                            updateQuantity(item.key, item.quantity - 1)
                          }
                          className="w-7 h-7 rounded-full bg-white/8 hover:bg-white/15 flex items-center justify-center text-white cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono-tabular font-bold text-sm text-white w-6 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={t('Increase quantity')}
                          onClick={() =>
                            updateQuantity(item.key, item.quantity + 1)
                          }
                          className="w-7 h-7 rounded-full bg-white/8 hover:bg-white/15 flex items-center justify-center text-white cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right min-w-[85px]">
                        <span className="font-mono-tabular font-bold text-base text-white">
                          {item.unitPriceUsdt * item.quantity} $
                        </span>
                      </div>

                      <button
                        type="button"
                        aria-label={product.name}
                        onClick={() => removeFromCart(item.key)}
                        className="p-2 rounded-xl text-[#A5A3C7] hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}

              <Link
                href="/boutique"
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#C4B5FD] hover:text-white pt-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t('Continue shopping')}</span>
              </Link>
            </div>

            {/* Order Summary */}
            <aside className="lg:col-span-4 rounded-3xl nexora-glass border border-[#8B5CF6]/40 p-6 sticky top-24">
              <h2 className="font-display font-bold text-lg text-white">
                {t('Order Summary')}
              </h2>

              <form onSubmit={handlePromoSubmit} className="mt-4">
                <label className="block text-xs text-[#A5A3C7] mb-1.5">
                  {t('Promo code (e.g. NEXORA10)').replace(/NEXORA10/g, 'MAXXSTRAM10')}
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#8B5CF6] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder={t('Promo code')}
                      className="w-full rounded-xl bg-[#070617]/90 border border-white/15 pl-9 pr-3 py-2 text-xs text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#8B5CF6]/25 hover:bg-[#8B5CF6]/40 border border-[#8B5CF6]/50 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    {t('Apply')}
                  </button>
                </div>
                {promoFeedback && (
                  <p
                    className={`mt-1.5 text-[11px] ${
                      promoFeedback.ok ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {promoFeedback.message}
                  </p>
                )}
              </form>

              <div className="mt-5 pt-5 border-t border-white/10 space-y-2.5 text-sm">
                <div className="flex items-center justify-between text-[#A5A3C7]">
                  <span>{t('Subtotal')}</span>
                  <span className="font-mono-tabular text-white">
                    {cartSubtotal} $
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex items-center justify-between text-emerald-400">
                    <span>{t('Discount ({code})', { code: promoCode })}</span>
                    <span className="font-mono-tabular">
                      -{discountAmount} $
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between text-[#A5A3C7]">
                  <span>{t('Binance Pay Fees')}</span>
                  <span className="font-mono-tabular text-emerald-400">
                    0.00 $
                  </span>
                </div>
                <div className="pt-3 border-t border-white/10 flex items-baseline justify-between">
                  <span className="font-display font-bold text-base text-white">
                    {t('Total due')}
                  </span>
                  <span className="font-mono-tabular font-extrabold text-2xl text-white">
                    {cartTotal} $
                  </span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="mt-6 w-full nexora-btn-primary rounded-full py-3.5 px-5 text-sm font-semibold text-white flex items-center justify-center gap-2"
              >
                <span>{t('Proceed to checkout')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <div className="mt-4 pt-4 border-t border-white/10 flex items-center gap-3">
                <BinanceUsdtEmblem compact />
                <span className="text-[11px] text-[#A5A3C7] leading-snug">
                  {t('Secure payment in $ (BEP20 · BSC) via Binance')}
                </span>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
