'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  Hash,
  Lock,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Tag,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { CartItem, useStore } from '@/context/store-context';
import { useLanguage } from '@/context/language-context';
import { resolveDurationOption } from '@/lib/data';
import { BinanceQrCode, BinanceUsdtEmblem } from '@/components/brand-artwork';

type PaymentMethod = 'binance-pay' | 'usdt-trc20';
type BinanceSubMode = 'qr' | 'id';

function generateOrderId(): string {
  return `NX-${Math.floor(10000 + Math.random() * 89999)}`;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, tDynamic, tStatus, localizeProduct } = useLanguage();
  const {
    isHydrated,
    cart,
    cartSubtotal,
    promoCode,
    discountRate,
    discountAmount,
    cartTotal,
    applyPromoCode,
    clearCart,
    addOrder,
    user,
    showToast,
    getProductById,
    paymentConfig,
  } = useStore();

  const directProductId = searchParams.get('product');
  const directAccountTypeId = searchParams.get('accountType');
  const directQtyRaw = Number(searchParams.get('qty'));
  const renewSubscriptionId = searchParams.get('renew') ?? undefined;

  const directItem: CartItem | null = useMemo(() => {
    if (!directProductId) return null;
    const product = getProductById(directProductId);
    if (!product) return null;
    const dur = resolveDurationOption(product, '12m');
    const acc =
      product.accountTypes.find((a) => a.id === directAccountTypeId) ??
      product.accountTypes[0];
    const qty =
      Number.isFinite(directQtyRaw) && directQtyRaw > 0
        ? Math.round(directQtyRaw)
        : 1;
    return {
      key: `${product.id}__${dur.id}__${acc.id}`,
      productId: product.id,
      durationId: dur.id,
      durationLabel: dur.label,
      accountTypeId: acc.id,
      accountTypeLabel: acc.label,
      unitPriceUsdt: dur.priceUsdt + acc.priceDelta,
      quantity: qty,
    };
  }, [directProductId, directAccountTypeId, directQtyRaw, getProductById]);

  const isDirectCheckout = Boolean(directItem);
  const checkoutItems = directItem ? [directItem] : cart;

  const effectiveSubtotal = directItem
    ? directItem.unitPriceUsdt * directItem.quantity
    : cartSubtotal;
  const effectiveDiscount = directItem
    ? Number((effectiveSubtotal * discountRate).toFixed(2))
    : discountAmount;
  const effectiveTotal = directItem
    ? Number(Math.max(0, effectiveSubtotal - effectiveDiscount).toFixed(2))
    : cartTotal;

  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [emailDraft, setEmailDraft] = useState<string | null>(null);
  const customerName = nameDraft ?? user?.name ?? '';
  const email = emailDraft ?? user?.email ?? '';
  const [accountPassword, setAccountPassword] = useState('');
  const [showAccountPassword, setShowAccountPassword] = useState(false);
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>('binance-pay');
  const [binanceSubMode, setBinanceSubMode] = useState<BinanceSubMode>('qr');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoFeedback, setPromoFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const brandName = (paymentConfig.siteName || 'Maxxstram').trim() || 'Maxxstram';
  const binancePayId = paymentConfig.binancePayId || '492647840';
  const binanceAccountName = paymentConfig.binanceAccountName || 'Tunisia_Dwn';
  const depositAddress =
    paymentConfig.trc20Address || '0xdf501c7200f2391ac91f0fc8c3b2f6b75b87f23a';

  const handleCopy = (value: string, fieldKey: string, label: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedField(fieldKey);
    showToast(t('{label} copied', { label }));
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanName = customerName.trim();
    const cleanEmail = email.trim();

    if (!cleanName || !EMAIL_PATTERN.test(cleanEmail)) {
      setFormError(
        t('Please provide your full name and a valid email address for delivery.')
      );
      return;
    }

    if (!user && accountPassword.trim().length < 4) {
      setFormError(
        t('Please choose a password (min. 4 characters) for your future NEXORA Client Area.').replace(/\bNEXORA\b/g, brandName)
      );
      return;
    }

    setFormError('');
    setIsSubmitting(true);
    const newId = generateOrderId();
    const summaryText = checkoutItems
      .map((item) => {
        const prod = getProductById(item.productId);
        return `${prod?.name ?? 'Abonnement'} (${item.durationLabel})${
          item.quantity > 1 ? ` x${item.quantity}` : ''
        }${renewSubscriptionId ? ' · Renouvellement' : ''}`;
      })
      .join(' · ');

    const purchasedItems = checkoutItems.map((item) => {
      const prod = getProductById(item.productId);
      return {
        productId: item.productId,
        name: prod?.name ?? 'Abonnement',
        brand: prod?.brand ?? 'iptv',
        durationLabel: item.durationLabel,
        accountTypeLabel: item.accountTypeLabel,
        unitPriceUsdt: item.unitPriceUsdt,
        quantity: item.quantity,
      };
    });

    const methodLabel =
      paymentMethod === 'binance-pay'
        ? binanceSubMode === 'qr'
          ? 'Binance Pay (QR Code)'
          : 'Binance Pay (ID)'
        : 'BEP20 (BSC) ($)';

    addOrder({
      id: newId,
      date: new Date().toISOString().slice(0, 10),
      customerName: cleanName,
      customerEmail: cleanEmail,
      customerPassword: user ? undefined : accountPassword.trim(),
      renewSubscriptionId,
      promoCodeUsed: promoCode || undefined,
      itemsSummary: summaryText,
      items: purchasedItems,
      subtotalUsdt: effectiveSubtotal,
      discountUsdt: effectiveDiscount,
      totalUsdt: effectiveTotal,
      status: 'En attente de preuve',
      paymentMethod: methodLabel,
      chatUnlocked: false,
      chatMessages: [],
      deliveryNote: t('Awaiting payment screenshot ({email})', {
        email: cleanEmail,
      }),
    });

    if (!isDirectCheckout) {
      clearCart();
    }
    router.push(`/commande/${newId}`);
  };

  if (checkoutItems.length === 0 && !isHydrated) {
    return (
      <main className="flex-1 bg-[#070617] py-16 px-4 text-center text-sm text-[#A5A3C7]">
        {t('Loading checkout...')}
      </main>
    );
  }

  if (checkoutItems.length === 0) {
    return (
      <main className="flex-1 bg-[#070617] py-16 px-4 text-center">
        <h1 className="font-display font-bold text-2xl text-white">
          {t('No item to pay for')}
        </h1>
        <p className="mt-2 text-sm text-[#A5A3C7]">
          {t('First add a subscription to your cart to proceed to payment.')}
        </p>
        <Link
          href="/boutique"
          className="mt-6 inline-flex items-center gap-2 rounded-full nexora-btn-primary px-6 py-3 text-sm font-semibold text-white"
        >
          <span>{t('Explore the Shop')}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-[#070617] py-10 lg:py-14 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-1/4 w-[480px] h-[320px] rounded-full bg-[#F59E0B]/10 blur-[140px]"
      />

      <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header & Unified 3-Step Flow */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <Link
              href={isDirectCheckout ? '/boutique' : '/panier'}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#C4B5FD] hover:text-white mb-3"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>
                {isDirectCheckout ? t('Back to shop') : t('Back to cart')}
              </span>
            </Link>

            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
              {renewSubscriptionId
                ? t('Renew your subscription (12 Months · $)')
                : t('Complete Order ($ - Binance)')}
            </h1>
            <p className="mt-1.5 text-sm text-[#A5A3C7]">
              {renewSubscriptionId
                ? t('Extend your active subscription by an extra 12 months directly in your Client Area.')
                : t('Your NEXORA Client Area will be created automatically after sending your payment proof.').replace(/\bNEXORA\b/g, brandName)}
            </p>
          </div>

          <nav
            aria-label={t('Payment instructions')}
            className="flex flex-wrap items-center gap-2 text-xs"
          >
            <span className="px-3 py-1.5 rounded-lg bg-[#8B5CF6]/25 border border-[#8B5CF6] text-white font-semibold whitespace-nowrap">
              {t('1. Details & Binance Transfer')}
            </span>
            <span className="text-white/25" aria-hidden="true">
              →
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[#A5A3C7] font-medium whitespace-nowrap">
              {t('2. Upload Payment Proof')}
            </span>
            <span className="text-white/25" aria-hidden="true">
              →
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[#A5A3C7] font-medium whitespace-nowrap">
              {t('3. Admin Chat & Activation')}
            </span>
          </nav>
        </div>

        {renewSubscriptionId && (
          <div className="mt-5 rounded-2xl bg-[#06B6DA]/12 border border-[#06B6DA]/40 px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm text-cyan-200">
            <RefreshCw className="w-4 h-4 shrink-0 text-[#06B6DA]" />
            <span>
              <strong>{t('12-Month Renewal Mode:')}</strong>{' '}
              {t('after validating your payment, your subscription duration will be extended by +12 months.')}
            </span>
          </div>
        )}

        <form
          onSubmit={handleConfirmOrder}
          className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Customer Info */}
            <section className="rounded-3xl bg-[#0D0B24] border border-white/10 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="font-display font-bold text-lg text-white">
                  {t('1. Delivery & Client Access Information')}
                </h2>
                {user && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>{user.email}</span>
                  </span>
                )}
              </div>

              {user && (
                <div className="mb-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/30 p-3.5 flex items-start gap-2.5 text-xs text-emerald-100">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="font-semibold">
                      {t('Connected Client Area: {email}', {
                        email: user.email,
                      })}
                    </p>
                    <p className="text-emerald-200/80">
                      {t('Your order and renewal will be attached automatically to this existing account.')}
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
                    {t('Full name *')}
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setNameDraft(e.target.value)}
                    placeholder={t('E.g.: Yassine Mansour')}
                    className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
                    {t('Delivery & login email *')}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmailDraft(e.target.value)}
                    placeholder={t('client@example.com')}
                    className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
                  />
                </div>

                {!user && (
                  <div className="sm:col-span-2 rounded-2xl bg-[#070617]/80 border border-[#8B5CF6]/35 p-4 space-y-2">
                    <label className="block text-xs font-semibold text-[#C4B5FD] flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5" />
                      <span>
                        {t('Password for your future Client Area *')}
                      </span>
                    </label>
                    <div className="relative">
                      <input
                        type={showAccountPassword ? 'text' : 'password'}
                        required
                        minLength={4}
                        value={accountPassword}
                        onChange={(e) => setAccountPassword(e.target.value)}
                        placeholder={t('Choose a password (min. 4 characters)')}
                        className="w-full rounded-xl bg-[#0D0B24] border border-white/15 pl-4 pr-10 py-2.5 text-sm text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowAccountPassword((v) => !v)}
                        aria-label={showAccountPassword ? t('Hide') : t('Show')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A5A3C7] hover:text-white cursor-pointer"
                      >
                        {showAccountPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    <p className="text-[11px] text-[#A5A3C7] leading-relaxed">
                      {t('Open registration without purchase is disabled: your account unlocks automatically upon payment to track remaining time (12 Months), renew, and contact admin.')}
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Step 2: Payment Method Selection ($) */}
            <section className="rounded-3xl bg-[#0D0B24] border border-white/10 p-6">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="font-display font-bold text-lg text-white">
                  {t('2. Payment Method ($)')}
                </h2>
                <BinanceUsdtEmblem compact />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('binance-pay')}
                  className={`rounded-2xl p-4 text-left border transition-all cursor-pointer ${
                    paymentMethod === 'binance-pay'
                      ? 'bg-[#F59E0B]/15 border-[#F59E0B]'
                      : 'bg-[#070617]/80 border-white/10 hover:border-white/30'
                  }`}
                >
                  <span className="block font-display font-bold text-sm text-white">
                    {t('Binance Pay (Recommended)')}
                  </span>
                  <span className="mt-1 block text-xs text-[#A5A3C7]">
                    {t('Instant transfer · 0 network fees')}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('usdt-trc20')}
                  className={`rounded-2xl p-4 text-left border transition-all cursor-pointer ${
                    paymentMethod === 'usdt-trc20'
                      ? 'bg-[#10B981]/15 border-[#10B981]'
                      : 'bg-[#070617]/80 border-white/10 hover:border-white/30'
                  }`}
                >
                  <span className="block font-display font-bold text-sm text-white">
                    {t('BEP20 Network (BSC)')}
                  </span>
                  <span className="mt-1 block text-xs text-[#A5A3C7]">
                    {t('BNB Smart Chain (BEP20) · USDT Deposit')}
                  </span>
                </button>
              </div>

              {/* Payment Instructions: Binance QR Code / Binance Pay ID / BEP20 */}
              <div className="mt-5 rounded-2xl bg-[#070617]/95 border border-white/15 p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#C4B5FD] flex items-center gap-2">
                    <Wallet className="w-4 h-4" />
                    <span>{t('Payment instructions')}</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-tabular text-xs font-bold text-white bg-[#110E2D] border border-white/15 px-3 py-1 rounded-lg">
                      {t('Amount: {amount} $', { amount: effectiveTotal })}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          String(effectiveTotal),
                          'Amount',
                          t('Amount: {amount} $', { amount: effectiveTotal })
                        )
                      }
                      className="px-2.5 py-1 rounded-lg bg-white/8 hover:bg-white/15 border border-white/15 text-[11px] font-semibold text-[#D1CFE8] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      <span>
                        {copiedField === 'Amount'
                          ? t('Copied')
                          : t('Copy amount')}
                      </span>
                    </button>
                  </div>
                </div>

                {paymentMethod === 'binance-pay' ? (
                  <div className="space-y-4">
                    {/* Sub-mode switcher: Scan QR Code OR Pay by Binance ID */}
                    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#110E2D] border border-white/10">
                      <button
                        type="button"
                        onClick={() => setBinanceSubMode('qr')}
                        className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                          binanceSubMode === 'qr'
                            ? 'bg-[#F59E0B] text-[#070617] shadow-sm'
                            : 'text-[#A5A3C7] hover:text-white'
                        }`}
                      >
                        <QrCode className="w-3.5 h-3.5 shrink-0" />
                        <span>{t('Scan QR Code')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setBinanceSubMode('id')}
                        className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                          binanceSubMode === 'id'
                            ? 'bg-[#F59E0B] text-[#070617] shadow-sm'
                            : 'text-[#A5A3C7] hover:text-white'
                        }`}
                      >
                        <Hash className="w-3.5 h-3.5 shrink-0" />
                        <span>{t('Pay by Binance ID')}</span>
                      </button>
                    </div>

                    {binanceSubMode === 'qr' ? (
                      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 rounded-2xl bg-[#110E2D]/85 border border-[#F59E0B]/30 p-4">
                        <BinanceQrCode
                          variant="binance"
                          customQrUrl={paymentConfig.binanceQrImageUrl}
                        />
                        <div className="space-y-2.5 text-center sm:text-left flex-1 min-w-0">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#F59E0B]">
                            <QrCode className="w-3.5 h-3.5" />
                            <span>{t('Scan & Pay via Binance App')}</span>
                          </span>
                          <p className="text-xs sm:text-sm font-semibold text-white">
                            {t('Scan this QR Code with the Binance app')}
                          </p>
                          <ol className="space-y-1 text-xs text-[#A5A3C7] list-decimal list-inside">
                            <li>{t('Open Binance and tap the Scan icon')}</li>
                            <li>
                              {t('Scan the {name} QR Code shown here', {
                                name: binanceAccountName,
                              })}
                            </li>
                            <li>
                              {t('Confirm sending')}{' '}
                              <strong className="text-white font-mono-tabular">
                                {effectiveTotal} $
                              </strong>
                            </li>
                          </ol>
                          <div className="pt-2 rounded-xl bg-[#070617]/90 border border-[#F59E0B]/30 px-3 py-2 flex items-center justify-between gap-2">
                            <div className="text-left min-w-0">
                              <span className="block text-[10px] text-[#A5A3C7]">
                                {t('Binance Pay ID')} ({binanceAccountName})
                              </span>
                              <span className="font-mono-tabular text-xs font-bold text-[#F59E0B] truncate block">
                                {binancePayId}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopy(
                                  binancePayId,
                                  'Binance Pay ID',
                                  t('Binance Pay ID')
                                )
                              }
                              className="px-2.5 py-1.5 rounded-lg bg-[#F59E0B]/15 hover:bg-[#F59E0B]/25 border border-[#F59E0B]/40 text-[11px] font-semibold text-[#F59E0B] inline-flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                            >
                              <Copy className="w-3 h-3" />
                              <span>
                                {copiedField === 'Binance Pay ID'
                                  ? t('Copied')
                                  : t('Copy ID')}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-3 rounded-xl bg-[#110E2D] border border-[#F59E0B]/30 px-4 py-3">
                          <div className="min-w-0">
                            <span className="block text-[11px] text-[#A5A3C7]">
                              {t('Binance Pay ID')} ({binanceAccountName})
                            </span>
                            <span className="font-mono-tabular text-sm sm:text-base font-bold text-[#F59E0B] truncate block">
                              {binancePayId} ({binanceAccountName})
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(
                                binancePayId,
                                'Binance Pay ID',
                                t('Binance Pay ID')
                              )
                            }
                            className="px-3.5 py-2 rounded-lg bg-[#F59E0B]/15 hover:bg-[#F59E0B]/25 border border-[#F59E0B]/40 text-xs font-semibold text-[#F59E0B] inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>
                              {copiedField === 'Binance Pay ID'
                                ? t('Copied')
                                : t('Copy ID')}
                            </span>
                          </button>
                        </div>
                        <p className="text-xs text-[#A5A3C7] leading-relaxed">
                          {t('In your Binance app: go to')}{' '}
                          <strong className="text-white">
                            {t('Binance Pay → Send → Pay ID')}
                          </strong>
                          , {t('paste the ID')}{' '}
                          <span className="font-mono-tabular text-white">
                            {binancePayId}
                          </span>{' '}
                          {t('and send')}{' '}
                          <strong className="text-white font-mono-tabular">
                            {effectiveTotal} $
                          </strong>
                          .
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 rounded-2xl bg-[#110E2D]/85 border border-[#10B981]/30 p-4">
                    <BinanceQrCode
                      variant="trc20"
                      customQrUrl={paymentConfig.trc20QrImageUrl}
                    />
                    <div className="flex-1 min-w-0 space-y-2.5 w-full">
                      <span className="block text-[11px] font-semibold text-emerald-300">
                        {t('BNB Smart Chain (BEP20) · Scan or copy address')}
                      </span>
                      <div className="flex items-center justify-between gap-2 rounded-xl bg-[#070617] border border-white/10 px-3 py-2.5">
                        <span className="font-mono-tabular text-xs font-bold text-emerald-300 break-all">
                          {depositAddress}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(
                              depositAddress,
                              'BEP20 Address',
                              t('BEP20 (BSC) Address')
                            )
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-xs text-white inline-flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>
                            {copiedField === 'BEP20 Address'
                              ? t('Copied')
                              : t('Copy')}
                          </span>
                        </button>
                      </div>
                      <p className="text-xs text-[#A5A3C7]">
                        {t('Send exactly')}{' '}
                        <strong className="text-white font-mono-tabular">
                          {effectiveTotal} $
                        </strong>{' '}
                        {t('on the')}{' '}
                        <strong className="text-emerald-300">BSC (BEP20)</strong>{' '}
                        {t('network.')}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {formError && (
              <div
                role="alert"
                className="rounded-2xl bg-rose-500/12 border border-rose-500/40 px-4 py-3 text-xs sm:text-sm text-rose-300 font-medium"
              >
                {formError}
              </div>
            )}
          </div>

          {/* Right Summary */}
          <aside className="lg:col-span-5 rounded-3xl nexora-glass border border-[#8B5CF6]/40 p-6 lg:sticky lg:top-24">
            <h2 className="font-display font-bold text-lg text-white mb-4">
              {t('Order Summary')}
            </h2>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {checkoutItems.map((item) => {
                const prod = getProductById(item.productId);
                const loc = prod ? localizeProduct(prod) : null;
                const matchedAcc = loc?.accountTypes.find(
                  (a) => a.id === item.accountTypeId
                );
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-3 text-xs border-b border-white/8 pb-3"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-white truncate">
                        {prod?.name ?? t('Subscription')} × {item.quantity}
                      </p>
                      <p className="text-[#A5A3C7] truncate">
                        {tStatus(item.durationLabel)} ·{' '}
                        {matchedAcc?.label ?? tDynamic(item.accountTypeLabel)}
                      </p>
                    </div>
                    <span className="font-mono-tabular font-bold text-white shrink-0">
                      {item.unitPriceUsdt * item.quantity} $
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 pt-4 border-t border-white/10">
              <label className="block text-[11px] text-[#A5A3C7] mb-1.5">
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
                  type="button"
                  onClick={() => setPromoFeedback(applyPromoCode(promoInput))}
                  className="rounded-xl bg-[#8B5CF6]/25 hover:bg-[#8B5CF6]/40 border border-[#8B5CF6]/50 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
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
              {!promoFeedback && promoCode && (
                <p className="mt-1.5 text-[11px] text-emerald-400">
                  {t('Active code: {code}', { code: promoCode })}
                </p>
              )}
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-[#A5A3C7]">
                <span>{t('Subtotal')}</span>
                <span className="font-mono-tabular text-white">
                  {effectiveSubtotal} $
                </span>
              </div>
              {effectiveDiscount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>
                    {promoCode
                      ? t('Discount ({code})', { code: promoCode })
                      : t('Discount')}
                  </span>
                  <span className="font-mono-tabular">
                    -{effectiveDiscount} $
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#A5A3C7]">
                <span>{t('Binance Pay Fees')}</span>
                <span className="font-mono-tabular text-emerald-400">
                  0.00 $
                </span>
              </div>
              <div className="pt-3 border-t border-white/10 flex items-baseline justify-between">
                <span className="font-display font-bold text-base text-white">
                  {t('Total to pay')}
                </span>
                <span className="font-mono-tabular font-extrabold text-2xl text-white">
                  {effectiveTotal} $
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-6 w-full nexora-btn-primary disabled:opacity-60 rounded-full py-3.5 px-5 text-sm font-semibold text-white flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                {isSubmitting
                  ? t('Creating order...')
                  : t('I completed the transfer · Send proof')}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            <p className="mt-2.5 text-[11px] text-[#C4B5FD] text-center leading-relaxed">
              {t('Next step: upload your Binance payment screenshot to unlock your Client Area.')}
            </p>

            <p className="mt-3 pt-3 border-t border-white/10 text-[11px] text-[#A5A3C7] flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
              <span>{t('Verified payment · Activation within 24h max')}</span>
            </p>
          </aside>
        </form>
      </div>
    </main>
  );
}

function CheckoutFallback() {
  const { t } = useLanguage();
  return (
    <main className="flex-1 bg-[#070617] py-16 px-4 text-center text-sm text-[#A5A3C7]">
      {t('Loading checkout...')}
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutFallback />}>
      <CheckoutContent />
    </Suspense>
  );
}
