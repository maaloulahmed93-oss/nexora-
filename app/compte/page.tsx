'use client';

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Layers,
  LogOut,
  MessageSquare,
  MessageSquareWarning,
  Package,
  RefreshCw,
  Send,
  Settings,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Tv,
  Wallet,
  X,
} from 'lucide-react';
import { BrandArtwork, NexoraMark } from '@/components/brand-artwork';
import { useStore } from '@/context/store-context';
import { useLanguage } from '@/context/language-context';
import { ClientSubscription, ComplaintCategory } from '@/lib/data';

type AccountTab =
  | 'abonnements'
  | 'chat'
  | 'services'
  | 'reclamations'
  | 'commandes'
  | 'parametres';

const COMPLAINT_CATEGORIES: ComplaintCategory[] = [
  'Coupure / Freeze',
  'Identifiants / Accès',
  'Chaînes / VOD manquantes',
  'Renouvellement',
  'Autre problème',
];

function formatDateLocale(isoOrDate: string, lang: string): string {
  const parsed = new Date(isoOrDate);
  if (Number.isNaN(parsed.getTime())) return isoOrDate;
  try {
    const locale = lang === 'ar' ? 'ar-TN' : lang;
    return parsed.toLocaleDateString(locale, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return parsed.toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
}

function getRemainingInfo(sub: ClientSubscription, nowMs: number) {
  if (!nowMs) {
    return {
      isExpired: false,
      days: 365,
      hours: 0,
      minutes: 0,
      seconds: 0,
      progressPct: 100,
    };
  }
  const expiresMs = new Date(sub.expiresAt).getTime();
  const startMs = new Date(sub.activatedAt ?? sub.purchasedAt).getTime();
  const diffMs = expiresMs - nowMs;

  if (!Number.isFinite(expiresMs) || diffMs <= 0) {
    return {
      isExpired: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      progressPct: 0,
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const spanMs = Math.max(expiresMs - startMs, 365 * 24 * 60 * 60 * 1000);
  const progressPct = Math.min(
    100,
    Math.max(2, Math.round((diffMs / spanMs) * 100))
  );

  return {
    isExpired: false,
    days,
    hours,
    minutes,
    seconds,
    progressPct,
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function AccountContent({
  initialTab,
  initialOrderId = '',
}: {
  initialTab: AccountTab | null;
  initialOrderId?: string;
}) {
  const { t, tDynamic, tStatus, localizeProduct, effectiveLanguage } =
    useLanguage();
  const {
    isHydrated,
    user,
    currentClientAccount,
    loginClientAsync,
    logoutUser,
    updateUserProfile,
    orders,
    products,
    addToCart,
    applyPromoCode,
    complaints,
    addComplaint,
    sendOrderChatMessage,
    showToast,
    paymentConfig,
  } = useStore();
  const brandName = (paymentConfig.siteName || 'Maxxstram').trim() || 'Maxxstram';

  const validTabs: AccountTab[] = [
    'abonnements',
    'chat',
    'services',
    'reclamations',
    'commandes',
    'parametres',
  ];
  const [activeTab, setActiveTab] = useState<AccountTab>(
    initialTab && validTabs.includes(initialTab) ? initialTab : 'abonnements'
  );
  const [selectedChatOrderId, setSelectedChatOrderId] =
    useState<string>(initialOrderId);
  const [chatMessageInput, setChatMessageInput] = useState<string>('');
  const [proofLightboxUrl, setProofLightboxUrl] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Login form state (strictly login only — no public registration)
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  // Live 1-second timer for remaining subscription time
  const [nowMs, setNowMs] = useState<number>(0);
  useEffect(() => {
    const startTimer = window.setTimeout(() => {
      setNowMs(Date.now());
    }, 0);
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => {
      window.clearTimeout(startTimer);
      window.clearInterval(interval);
    };
  }, []);

  // Complaint form state
  const [selectedSubId, setSelectedSubId] = useState<string>('');
  const [complaintCategory, setComplaintCategory] =
    useState<ComplaintCategory>('Coupure / Freeze');
  const [complaintSubject, setComplaintSubject] = useState('');
  const [complaintMessage, setComplaintMessage] = useState('');
  const [complaintFeedback, setComplaintFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  // Settings draft state
  const [editName, setEditName] = useState<string | null>(null);
  const [editTelegram, setEditTelegram] = useState<string | null>(null);
  const [editNetwork, setEditNetwork] = useState<
    'TRC20' | 'Binance Pay' | 'BEP20' | null
  >(null);

  const clientOrders = useMemo(() => {
    if (!user) return [];
    const cleanEmail = user.email.trim().toLowerCase();
    return orders.filter(
      (o) => o.customerEmail?.trim().toLowerCase() === cleanEmail
    );
  }, [orders, user]);

  const subscriptions = useMemo(() => {
    const rawSubs = currentClientAccount?.subscriptions ?? [];
    const oneYearMs = 365 * 24 * 60 * 60 * 1000;
    return rawSubs.map((sub) => {
      if (sub.status === 'Actif') return sub;
      const matchedOrder = clientOrders.find((o) => o.id === sub.orderId);
      if (!matchedOrder || matchedOrder.status !== 'Compte activé') {
        return sub;
      }

      const guideMessages = (matchedOrder.chatMessages ?? []).filter(
        (m) => m.sender === 'owner' && Array.isArray(m.guides) && m.guides.length > 0
      );
      const latestGuides = guideMessages[guideMessages.length - 1]?.guides ?? [];
      const matchedGuide =
        latestGuides.find((g) => g.productName === sub.productName) ??
        latestGuides[0];

      const baseStartMs = (() => {
        const parsed = new Date(sub.activatedAt || sub.purchasedAt).getTime();
        return Number.isFinite(parsed) ? parsed : Date.now();
      })();

      return {
        ...sub,
        status: 'Actif' as const,
        activatedAt: sub.activatedAt || sub.purchasedAt || new Date(baseStartMs).toISOString(),
        expiresAt: new Date(baseStartMs + oneYearMs).toISOString(),
        deliveredLogin: matchedGuide?.deliveredLogin ?? sub.deliveredLogin,
        deliveredSecret: matchedGuide?.deliveredSecret ?? sub.deliveredSecret,
        activationGuide: matchedGuide?.guideText ?? sub.activationGuide,
      };
    });
  }, [currentClientAccount, clientOrders]);

  const clientComplaints = useMemo(() => {
    if (!user) return [];
    const cleanEmail = user.email.trim().toLowerCase();
    return complaints.filter(
      (c) => c.clientEmail.trim().toLowerCase() === cleanEmail
    );
  }, [complaints, user]);

  const activeChatOrder = useMemo(() => {
    if (clientOrders.length === 0) return null;
    return (
      clientOrders.find((o) => o.id === selectedChatOrderId) ??
      clientOrders[0]
    );
  }, [clientOrders, selectedChatOrderId]);

  const activeChatMessagesCount = activeChatOrder?.chatMessages?.length ?? 0;
  useEffect(() => {
    if (activeTab === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeTab, activeChatOrder?.id, activeChatMessagesCount]);

  const totalChatMessagesCount = useMemo(
    () =>
      clientOrders.reduce(
        (sum, o) =>
          sum +
          (o.chatMessages?.filter((m) => m.sender !== 'system').length ?? 0),
        0
      ),
    [clientOrders]
  );

  const activeOwnedProductIds = useMemo(() => {
    const set = new Set<string>();
    subscriptions.forEach((sub) => {
      if (sub.status === 'Actif') {
        set.add(sub.productId);
      }
    });
    return set;
  }, [subscriptions]);

  const activeSubsCount = useMemo(
    () => subscriptions.filter((s) => s.status === 'Actif').length,
    [subscriptions]
  );

  const pendingOrdersCount = useMemo(
    () =>
      clientOrders.filter(
        (o) => o.status !== 'Compte activé' && o.status !== 'Livré'
      ).length,
    [clientOrders]
  );

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.includes('@') || passwordInput.length < 4) {
      setAuthError(
        t('Please enter a valid email and your password (min. 4 characters).')
      );
      return;
    }
    const result = await loginClientAsync(emailInput, passwordInput);
    if (!result.ok) {
      setAuthError(result.message);
      return;
    }
    setAuthError('');
  };

  const handleComplaintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetSub =
      subscriptions.find((s) => s.id === selectedSubId) ?? subscriptions[0];

    if (!targetSub) {
      setComplaintFeedback({
        ok: false,
        text: t('No subscription found on your account to attach the complaint.'),
      });
      return;
    }

    const res = addComplaint({
      subscriptionId: targetSub.id,
      orderId: targetSub.orderId,
      productName: targetSub.productName,
      category: complaintCategory,
      subject: complaintSubject,
      message: complaintMessage,
    });

    if (!res.ok) {
      setComplaintFeedback({ ok: false, text: res.message });
      return;
    }

    setComplaintSubject('');
    setComplaintMessage('');
    setComplaintFeedback({
      ok: true,
      text: t('Complaint automatically sent to the NEXORA Administrator. They have been alerted on your activated account.').replace(/\bNEXORA\b/gi, brandName),
    });
  };

  if (!user && !isHydrated) {
    return (
      <main className="flex-1 bg-[#070617] py-16 px-4 text-center text-sm text-[#A5A3C7]">
        {t('NEXORA Client Area').replace(/\bNEXORA\b/gi, brandName)}...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex-1 bg-[#070617] py-12 px-4 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/3 w-[440px] h-[300px] rounded-full bg-[#8B5CF6]/16 blur-[130px]"
        />

        <div className="relative max-w-md mx-auto rounded-3xl nexora-glass border border-[#8B5CF6]/40 p-7 sm:p-8 shadow-[0_24px_70px_rgba(0,0,0,0.8)]">
          <div className="text-center mb-6">
            <div className="flex justify-center mb-3">
              <NexoraMark size="lg" logoUrl={paymentConfig.siteLogoUrl} />
            </div>
            <h1 className="font-display font-extrabold text-2xl text-white">
              {t('NEXORA Client Area').replace(/\bNEXORA\b/gi, brandName)}
            </h1>
            <p className="mt-1.5 text-xs text-[#A5A3C7]">
              {t('Login exclusively reserved for customers who have purchased a subscription.')}
            </p>
          </div>

          {initialOrderId && (
            <div className="mb-4 rounded-2xl bg-[#8B5CF6]/15 border border-[#8B5CF6]/45 p-3.5 text-xs text-[#E2E0F5] leading-relaxed">
              {t('Connect with your purchase email to open the chat for order #{id}.', {
                id: initialOrderId,
              })}
            </div>
          )}

          <div className="mb-5 rounded-2xl bg-[#070617]/90 border border-[#06B6DA]/35 p-3.5 flex items-start gap-2.5 text-xs text-[#D1CFE8]">
            <ShieldCheck className="w-4 h-4 text-[#06B6DA] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold text-white">
                {t('Account created only after purchase & payment')}
              </p>
              <p className="text-[11px] text-[#A5A3C7] leading-relaxed">
                {t('Free registration is disabled. Purchase your 12-Month subscription then upload payment proof to unlock your personal space.')}
              </p>
            </div>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#D1CFE8] mb-1">
                {t('Purchase email address')}
              </label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder={t('you@example.com')}
                className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#D1CFE8] mb-1">
                {t('Password')}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl bg-[#070617]/90 border border-white/15 pl-4 pr-10 py-2.5 text-sm text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? t('Hide') : t('Show')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A5A3C7] hover:text-white cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {authError && (
              <div className="rounded-xl bg-rose-500/12 border border-rose-500/35 p-3 text-xs text-rose-300 leading-relaxed">
                {authError}
              </div>
            )}

            <button
              type="submit"
              className="w-full nexora-btn-primary rounded-full py-3 text-sm font-semibold text-white cursor-pointer"
            >
              {t('Sign in to my account')}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/10 text-center space-y-2.5">
            <p className="text-xs text-[#A5A3C7]">
              {t('No active subscription yet?')}
            </p>
            <Link
              href="/boutique"
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-white/8 hover:bg-white/14 border border-white/15 py-2.5 px-4 text-xs font-semibold text-white transition-colors"
            >
              <span>{t('Buy a subscription (12 Months)')}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C4B5FD]" />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-[#070617] py-10 lg:py-14">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Client Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#C4B5FD]">
                {t('My NEXORA Client Area').replace(/NEXORA/gi, brandName)}
              </span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-semibold">
                {t('{count} subscription(s)', { count: subscriptions.length })}
              </span>
            </div>
            <h1 className="mt-1 font-display font-extrabold text-2xl sm:text-3xl text-white">
              {t('Hello, {name}', { name: user.name })}
            </h1>
            <p className="text-xs text-[#A5A3C7] mt-0.5">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={logoutUser}
            className="inline-flex items-center gap-2 rounded-full bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 px-4 py-2 text-xs font-semibold text-rose-200 cursor-pointer self-start sm:self-auto"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t('Sign Out')}</span>
          </button>
        </div>

        {/* Quick KPI Overview Strip */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <button
            type="button"
            onClick={() => setActiveTab('abonnements')}
            className="rounded-2xl bg-[#0D0B24] hover:border-[#8B5CF6]/55 border border-white/10 p-4 text-left transition-colors cursor-pointer flex items-center justify-between gap-3"
          >
            <div>
              <span className="text-xs text-[#A5A3C7]">
                {t('Active subscriptions')}
              </span>
              <p className="mt-1 font-mono-tabular font-extrabold text-2xl text-white">
                {activeSubsCount}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center shrink-0">
              <Tv className="w-5 h-5 text-emerald-300" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('chat')}
            className="rounded-2xl bg-[#0D0B24] hover:border-[#8B5CF6]/55 border border-white/10 p-4 text-left transition-colors cursor-pointer flex items-center justify-between gap-3"
          >
            <div>
              <span className="text-xs text-[#A5A3C7]">
                {t('Pending verification')}
              </span>
              <p className="mt-1 font-mono-tabular font-extrabold text-2xl text-white">
                {pendingOrdersCount}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#F59E0B]/15 border border-[#F59E0B]/35 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 text-[#FBBF24]" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('commandes')}
            className="rounded-2xl bg-[#0D0B24] hover:border-[#8B5CF6]/55 border border-white/10 p-4 text-left transition-colors cursor-pointer flex items-center justify-between gap-3"
          >
            <div>
              <span className="text-xs text-[#A5A3C7]">
                {t('Total orders')}
              </span>
              <p className="mt-1 font-mono-tabular font-extrabold text-2xl text-white">
                {clientOrders.length}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#8B5CF6]/15 border border-[#8B5CF6]/40 flex items-center justify-center shrink-0">
              <Package className="w-5 h-5 text-[#C4B5FD]" />
            </div>
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar Tabs (scrollable compact row on mobile, sticky sidebar on desktop) */}
          <aside className="lg:col-span-3 rounded-2xl lg:rounded-3xl bg-[#0D0B24] border border-white/10 p-2 lg:p-3 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible lg:sticky lg:top-24">
            {[
              {
                id: 'abonnements',
                label: t('My Subscriptions'),
                icon: Tv,
                badge: subscriptions.length,
              },
              {
                id: 'chat',
                label: t('Admin Chat'),
                icon: MessageSquare,
                badge: totalChatMessagesCount,
              },
              {
                id: 'services',
                label: t('Other Services'),
                icon: Sparkles,
                badge: products.length,
              },
              {
                id: 'reclamations',
                label: t('Complaints & Support'),
                icon: MessageSquareWarning,
                badge: clientComplaints.length,
              },
              {
                id: 'commandes',
                label: t('My Orders'),
                icon: Package,
                badge: clientOrders.length,
              },
              { id: 'parametres', label: t('Settings'), icon: Settings },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as AccountTab)}
                  className={`lg:w-full flex items-center justify-between gap-2 px-3.5 lg:px-4 py-2.5 lg:py-3 rounded-xl lg:rounded-2xl text-xs sm:text-sm font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'nexora-btn-primary text-white font-semibold'
                      : 'text-[#A5A3C7] hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </span>
                  {typeof tab.badge === 'number' && tab.badge > 0 && (
                    <span
                      className={`font-mono-tabular text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-white/8 text-[#C4B5FD]'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </aside>

          {/* Content Area */}
          <div className="lg:col-span-9 space-y-6">
            {/* MODULE 1: MY SUBSCRIPTIONS */}
            {activeTab === 'abonnements' && (
              <div className="space-y-5">
                <div className="rounded-3xl nexora-glass border border-white/10 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <div>
                      <h2 className="font-display font-bold text-xl text-white">
                        {t('My Active Subscriptions & Remaining Time')}
                      </h2>
                      <p className="text-xs text-[#A5A3C7] mt-0.5">
                        {t('Track your purchase date, live countdown (12 Months), and renew your account at any time.')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('services')}
                      className="rounded-full bg-[#8B5CF6]/20 hover:bg-[#8B5CF6]/35 border border-[#8B5CF6]/50 px-4 py-2 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-[#C4B5FD]" />
                      <span>{t('View other services')}</span>
                    </button>
                  </div>

                  {subscriptions.length === 0 ? (
                    <div className="rounded-2xl bg-[#070617]/80 border border-white/10 p-8 text-center space-y-3">
                      <p className="text-sm text-[#A5A3C7]">
                        {t('No subscription is attached to your account yet.')}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('services')}
                        className="nexora-btn-primary rounded-full px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        {t('Explore 12-Month subscriptions')}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {subscriptions.map((sub) => {
                        const matchedProduct = products.find(
                          (p) => p.id === sub.productId
                        );
                        const loc = matchedProduct
                          ? localizeProduct(matchedProduct)
                          : null;
                        const matchedAcc = loc?.accountTypes.find(
                          (a) => a.label === sub.accountTypeLabel
                        );
                        const remaining = getRemainingInfo(sub, nowMs);
                        const isPending =
                          sub.status === 'En attente de validation';
                        const isExpired = !isPending && remaining.isExpired;
                        const pendingRenewalOrder = clientOrders.find(
                          (o) =>
                            o.renewSubscriptionId === sub.id &&
                            o.status !== 'Compte activé' &&
                            o.status !== 'Livré'
                        );

                        return (
                          <div
                            key={sub.id}
                            className={`rounded-2xl bg-[#070617]/90 border p-5 space-y-4 ${
                              isExpired
                                ? 'border-rose-500/45'
                                : isPending
                                  ? 'border-amber-400/40'
                                  : 'border-[#8B5CF6]/35'
                            }`}
                          >
                            {/* Top Info Row */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                              <div className="flex items-center gap-4 min-w-0">
                                <div className="w-24 h-16 rounded-xl overflow-hidden border border-white/10 shrink-0">
                                  <BrandArtwork
                                    brand={sub.brand}
                                    variant="card"
                                    imageUrl={matchedProduct?.imageUrl}
                                    customTitle={sub.productName}
                                    customAccent={matchedProduct?.customAccent}
                                  />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="font-display font-bold text-lg text-white truncate">
                                      {sub.productName}
                                    </h3>
                                    <span
                                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                                        isPending
                                          ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                                          : isExpired
                                            ? 'bg-rose-500/15 border-rose-400/40 text-rose-300'
                                            : 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                                      }`}
                                    >
                                      {isPending ? (
                                        <Clock className="w-3 h-3" />
                                      ) : isExpired ? (
                                        <AlertTriangle className="w-3 h-3" />
                                      ) : (
                                        <CheckCircle2 className="w-3 h-3" />
                                      )}
                                      <span>
                                        {isPending
                                          ? t('Pending validation')
                                          : isExpired
                                            ? t('Expired · Renew now')
                                            : t('Active · 12 Months')}
                                      </span>
                                    </span>
                                  </div>
                                  <p className="text-xs text-[#A5A3C7] mt-0.5">
                                    {matchedAcc?.label ??
                                      tDynamic(sub.accountTypeLabel)}{' '}
                                    · {t('Order')}{' '}
                                    <span className="font-mono-tabular text-[#C4B5FD]">
                                      #{sub.orderId}
                                    </span>
                                  </p>
                                </div>
                              </div>

                              <div className="text-left sm:text-right shrink-0">
                                <span className="block text-[11px] text-[#A5A3C7]">
                                  {t('Annual price')}
                                </span>
                                <span className="font-mono-tabular font-extrabold text-xl text-white">
                                  {sub.unitPriceUsdt} $
                                </span>
                              </div>
                            </div>

                            {/* Dates + Live Remaining Time Countdown */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              <div className="rounded-xl bg-[#0D0B24] border border-white/10 p-3.5">
                                <span className="text-[11px] text-[#A5A3C7] flex items-center gap-1.5">
                                  <Calendar className="w-3.5 h-3.5 text-[#C4B5FD]" />
                                  <span>{t('Purchase date')}</span>
                                </span>
                                <p className="mt-1 font-mono-tabular font-bold text-sm text-white">
                                  {formatDateLocale(
                                    sub.purchasedAt,
                                    effectiveLanguage
                                  )}
                                </p>
                                {sub.lastRenewedAt && (
                                  <p className="text-[10px] text-cyan-300 mt-0.5">
                                    {t('Renewed on {date}', {
                                      date: formatDateLocale(
                                        sub.lastRenewedAt,
                                        effectiveLanguage
                                      ),
                                    })}
                                  </p>
                                )}
                              </div>

                              <div className="rounded-xl bg-[#0D0B24] border border-white/10 p-3.5">
                                <span className="text-[11px] text-[#A5A3C7] flex items-center gap-1.5">
                                  <Calendar className="w-3.5 h-3.5 text-[#06B6DA]" />
                                  <span>{t('Validity end (12 Months)')}</span>
                                </span>
                                <p className="mt-1 font-mono-tabular font-bold text-sm text-white">
                                  {isPending
                                    ? t('Upon Admin validation')
                                    : formatDateLocale(
                                        sub.expiresAt,
                                        effectiveLanguage
                                      )}
                                </p>
                              </div>

                              <div
                                className={`rounded-xl border p-3.5 ${
                                  isExpired
                                    ? 'bg-rose-500/10 border-rose-500/35'
                                    : isPending
                                      ? 'bg-amber-500/10 border-amber-500/35'
                                      : 'bg-emerald-500/10 border-emerald-500/35'
                                }`}
                              >
                                <span className="text-[11px] text-[#D1CFE8] flex items-center gap-1.5">
                                  <Clock className="w-3.5 h-3.5 text-emerald-300" />
                                  <span>{t('Live remaining time')}</span>
                                </span>
                                {isPending ? (
                                  <p className="mt-1 font-semibold text-xs text-amber-200">
                                    {t('Verifying Binance payment...')}
                                  </p>
                                ) : isExpired ? (
                                  <p className="mt-1 font-mono-tabular font-bold text-sm text-rose-300">
                                    {t('00d 00h 00m 00s (Expired)')}
                                  </p>
                                ) : (
                                  <p className="mt-1 font-mono-tabular font-extrabold text-sm sm:text-base text-emerald-300">
                                    {t('{d}d {h}h {m}m {s}s', {
                                      d: remaining.days,
                                      h: pad2(remaining.hours),
                                      m: pad2(remaining.minutes),
                                      s: pad2(remaining.seconds),
                                    })}
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Progress Bar */}
                            {!isPending && (
                              <div className="space-y-1">
                                <div className="h-2 w-full rounded-full bg-white/8 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full transition-all duration-500 ${
                                      isExpired
                                        ? 'bg-rose-500'
                                        : 'bg-gradient-to-r from-[#8B5CF6] via-[#06B6DA] to-[#10B981]'
                                    }`}
                                    style={{
                                      width: `${remaining.progressPct}%`,
                                    }}
                                  />
                                </div>
                              </div>
                            )}

                            {isPending ? (
                              <div className="rounded-xl bg-amber-500/10 border border-amber-400/35 p-3.5 text-xs text-amber-100 flex items-start gap-2.5">
                                <Clock className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                                <p className="leading-relaxed">
                                  {t('Payment verification takes up to 24 hours maximum (never exceeding 24h). Once validated by the administrator, your subscription code and activation guide will appear directly here.')}
                                </p>
                              </div>
                            ) : (sub.deliveredLogin ||
                                sub.deliveredSecret ||
                                sub.activationGuide) ? (
                              <div className="rounded-2xl bg-[#0D0B24] border border-emerald-400/35 p-4 space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                                    <KeyRound className="w-4 h-4 shrink-0" />
                                    <span>{t('Code, Credentials & Activation Guide')}</span>
                                  </span>
                                  {sub.activationGuide && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        navigator.clipboard?.writeText(
                                          tDynamic(sub.activationGuide ?? '')
                                        );
                                        showToast(
                                          t('Guide {name} copied', {
                                            name: sub.productName,
                                          })
                                        );
                                      }}
                                      className="inline-flex items-center gap-1 rounded-lg bg-white/8 hover:bg-white/15 border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-[#C4B5FD] cursor-pointer"
                                    >
                                      <Copy className="w-3 h-3" />
                                      <span>{t('Copy guide')}</span>
                                    </button>
                                  )}
                                </div>

                                {(sub.deliveredLogin || sub.deliveredSecret) && (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                    {sub.deliveredLogin && (
                                      <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/30 px-3 py-2 flex items-center justify-between gap-2">
                                        <div className="min-w-0">
                                          <span className="block text-[10px] uppercase tracking-wider text-emerald-300/80">
                                            {t('Username / Login:')}
                                          </span>
                                          <span className="font-mono-tabular text-xs font-bold text-white break-all">
                                            {sub.deliveredLogin}
                                          </span>
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            navigator.clipboard?.writeText(
                                              sub.deliveredLogin ?? ''
                                            );
                                            showToast(
                                              t('{label} copied', {
                                                label: t('Username / Login:'),
                                              })
                                            );
                                          }}
                                          aria-label={t('Copy')}
                                          className="p-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-emerald-200 shrink-0 cursor-pointer"
                                        >
                                          <Copy className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    )}
                                    {sub.deliveredSecret && (
                                      <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/30 px-3 py-2 flex items-center justify-between gap-2">
                                        <div className="min-w-0">
                                          <span className="block text-[10px] uppercase tracking-wider text-emerald-300/80">
                                            {t('Code / Pass:')}
                                          </span>
                                          <span className="font-mono-tabular text-xs font-bold text-white break-all">
                                            {sub.deliveredSecret}
                                          </span>
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            navigator.clipboard?.writeText(
                                              sub.deliveredSecret ?? ''
                                            );
                                            showToast(
                                              t('{label} copied', {
                                                label: t('Code / Pass:'),
                                              })
                                            );
                                          }}
                                          aria-label={t('Copy')}
                                          className="p-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-emerald-200 shrink-0 cursor-pointer"
                                        >
                                          <Copy className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                )}

                                {sub.activationGuide && (
                                  <div className="rounded-xl bg-[#070617]/85 border border-white/10 p-3 space-y-1">
                                    <span className="text-[11px] font-semibold text-[#C4B5FD] flex items-center gap-1.5">
                                      <BookOpen className="w-3.5 h-3.5 text-[#06B6DA]" />
                                      <span>{t('Activation guide')}</span>
                                    </span>
                                    <p className="text-xs text-[#E2E0F5] leading-relaxed whitespace-pre-line">
                                      {tDynamic(sub.activationGuide)}
                                    </p>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-xs text-[#A5A3C7]">
                                {t('Your subscription is active. Open Admin Chat if you need your activation guide or credentials sent again.')}
                              </div>
                            )}

                            {pendingRenewalOrder && (
                              <div className="rounded-xl bg-[#06B6DA]/12 border border-[#06B6DA]/35 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-cyan-100">
                                <span className="flex items-center gap-2">
                                  <RefreshCw className="w-3.5 h-3.5 text-[#06B6DA] shrink-0" />
                                  <span>
                                    {t('Renewal (+12 Months) pending verification (#{id})', {
                                      id: pendingRenewalOrder.id,
                                    })}
                                  </span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedChatOrderId(pendingRenewalOrder.id);
                                    setActiveTab('chat');
                                  }}
                                  className="text-xs font-semibold text-white hover:text-cyan-200 underline underline-offset-2 cursor-pointer"
                                >
                                  {t('Track in chat')}
                                </button>
                              </div>
                            )}

                            {!isPending &&
                              !isExpired &&
                              remaining.days <= 30 &&
                              !pendingRenewalOrder && (
                                <div className="rounded-xl bg-amber-500/12 border border-amber-400/35 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-100">
                                  <span className="flex items-center gap-2">
                                    <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                                    <span>
                                      {t('Expires in {days} day(s) — renew now', {
                                        days: remaining.days,
                                      })}
                                    </span>
                                  </span>
                                  <Link
                                    href={`/checkout?product=${sub.productId}&renew=${sub.id}`}
                                    className="text-xs font-semibold text-amber-200 hover:text-white underline underline-offset-2"
                                  >
                                    {t('Renew (+12 Months)')}
                                  </Link>
                                </div>
                              )}

                            {/* Action Footer: Context-aware actions */}
                            <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-2.5">
                              {!isPending && (
                                <Link
                                  href={`/checkout?product=${sub.productId}&renew=${sub.id}`}
                                  className="nexora-btn-primary rounded-full px-4 py-2 text-xs font-semibold text-white inline-flex items-center gap-1.5 whitespace-nowrap"
                                >
                                  <RefreshCw className="w-3.5 h-3.5" />
                                  <span>
                                    {isExpired
                                      ? t('Renew my account (12 Months)')
                                      : t('Renew (+12 Months)')}
                                  </span>
                                </Link>
                              )}

                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedChatOrderId(sub.orderId);
                                  setActiveTab('chat');
                                }}
                                className={`rounded-full px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                                  isPending
                                    ? 'nexora-btn-primary text-white'
                                    : 'bg-[#8B5CF6]/20 hover:bg-[#8B5CF6]/35 border border-[#8B5CF6]/50 text-white'
                                }`}
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                                <span>{t('Chat with Admin')}</span>
                              </button>

                              <Link
                                href={`/commande/${sub.orderId}`}
                                className="rounded-full bg-white/6 hover:bg-white/12 border border-white/15 px-3.5 py-2 text-xs font-semibold text-[#D1CFE8] inline-flex items-center gap-1.5 whitespace-nowrap"
                              >
                                <span>{t('Order details')}</span>
                              </Link>

                              {!isPending && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedSubId(sub.id);
                                    setComplaintFeedback(null);
                                    setActiveTab('reclamations');
                                  }}
                                  className="rounded-full bg-amber-500/12 hover:bg-amber-500/22 border border-amber-400/35 px-4 py-2 text-xs font-semibold text-amber-200 inline-flex items-center gap-1.5 cursor-pointer ml-auto whitespace-nowrap"
                                >
                                  <ShieldAlert className="w-3.5 h-3.5" />
                                  <span>{t('Report an issue')}</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* MODULE 1B: REAL ADMIN <-> CLIENT CHAT */}
            {activeTab === 'chat' && (
              <div className="rounded-3xl nexora-glass border border-[#8B5CF6]/40 overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
                <div className="px-6 py-4 border-b border-white/10 bg-[#120F31]/90 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <NexoraMark size="md" logoUrl={paymentConfig.siteLogoUrl} />
                    <div>
                      <h2 className="font-display font-bold text-lg text-white">
                        {t('Direct Chat with Admin — NEXORA').replace(/\bNEXORA\b/gi, brandName)}
                      </h2>
                      <p className="text-xs text-[#A5A3C7]">
                        {t('Ask questions, track payment verification (24h max), or receive activation help directly from the administrator.')}
                      </p>
                    </div>
                  </div>
                </div>

                {clientOrders.length === 0 || !activeChatOrder ? (
                  <div className="p-8 text-center space-y-3">
                    <p className="text-sm text-[#A5A3C7]">
                      {t('No orders associated with {email}.', { email: user.email })}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('services')}
                      className="nexora-btn-primary rounded-full px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      {t('Explore 12-Month subscriptions')}
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Order Conversation Switcher */}
                    {clientOrders.length > 1 && (
                      <div className="px-5 py-3 border-b border-white/10 bg-[#0D0B24] flex flex-wrap items-center gap-2">
                        <span className="text-[11px] text-[#A5A3C7] mr-1">
                          {t('Order')}:
                        </span>
                        {clientOrders.map((ord) => {
                          const selected = ord.id === activeChatOrder.id;
                          return (
                            <button
                              key={ord.id}
                              type="button"
                              onClick={() => setSelectedChatOrderId(ord.id)}
                              className={`rounded-full px-3 py-1 text-xs font-semibold border transition-colors cursor-pointer ${
                                selected
                                  ? 'nexora-btn-primary border-transparent text-white'
                                  : 'bg-[#070617] border-white/15 text-[#A5A3C7] hover:text-white'
                              }`}
                            >
                              #{ord.id} · {tStatus(ord.status)}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Active Order Context Header + 3-Step Status Track */}
                    <div className="px-5 py-3 border-b border-white/8 bg-[#0D0B24]/60 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-white font-semibold truncate">
                          #{activeChatOrder.id} · {tDynamic(activeChatOrder.itemsSummary)}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          {(activeChatOrder.status === 'Compte activé' ||
                            activeChatOrder.status === 'Livré') && (
                            <button
                              type="button"
                              onClick={() => setActiveTab('abonnements')}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/45 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 cursor-pointer whitespace-nowrap"
                            >
                              <span>{t('View codes & remaining time')}</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                          <span
                            className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ${
                              activeChatOrder.status === 'Compte activé' ||
                              activeChatOrder.status === 'Livré'
                                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                                : 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                            }`}
                          >
                            {tStatus(activeChatOrder.status)}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span
                          className={`font-semibold ${
                            activeChatOrder.proofImageUrl
                              ? 'text-emerald-300'
                              : 'text-amber-300'
                          }`}
                        >
                          {t('1. Proof sent')}
                        </span>
                        <span className="text-white/25" aria-hidden="true">
                          ·
                        </span>
                        <span
                          className={`font-semibold ${
                            activeChatOrder.status === 'Compte activé' ||
                            activeChatOrder.status === 'Livré'
                              ? 'text-emerald-300'
                              : activeChatOrder.proofImageUrl
                                ? 'text-[#C4B5FD]'
                                : 'text-[#A5A3C7]'
                          }`}
                        >
                          {t('2. Admin verification (24h max)')}
                        </span>
                        <span className="text-white/25" aria-hidden="true">
                          ·
                        </span>
                        <span
                          className={`font-semibold ${
                            activeChatOrder.status === 'Compte activé' ||
                            activeChatOrder.status === 'Livré'
                              ? 'text-emerald-300'
                              : 'text-[#A5A3C7]'
                          }`}
                        >
                          {t('3. Activated & guides delivered')}
                        </span>
                      </div>
                    </div>

                    {/* Payment Proof Banner for Selected Order */}
                    <div className="px-5 py-3 border-b border-white/10 bg-[#070617]/80 flex flex-wrap items-center justify-between gap-3">
                      {activeChatOrder.proofImageUrl ? (
                        <>
                          <div className="flex items-center gap-3 min-w-0">
                            <button
                              type="button"
                              onClick={() =>
                                setProofLightboxUrl(activeChatOrder.proofImageUrl!)
                              }
                              className="shrink-0 rounded-lg overflow-hidden border border-emerald-400/40 cursor-zoom-in"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={activeChatOrder.proofImageUrl}
                                alt={t('Payment proof')}
                                referrerPolicy="no-referrer"
                                className="w-16 h-11 object-cover"
                              />
                            </button>
                            <div className="min-w-0 text-xs">
                              <p className="font-semibold text-emerald-300 flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                <span>{t('Proof sent successfully')}</span>
                              </p>
                              <p className="text-[11px] text-[#A5A3C7] truncate">
                                {activeChatOrder.proofFileName
                                  ? t('File: {name}', {
                                      name: activeChatOrder.proofFileName,
                                    })
                                  : t('Payment proof')}
                                {activeChatOrder.txReference
                                  ? ` · TXID: ${activeChatOrder.txReference}`
                                  : ''}
                              </p>
                            </div>
                          </div>
                          {activeChatOrder.status !== 'Compte activé' &&
                            activeChatOrder.status !== 'Livré' && (
                              <Link
                                href={`/commande/${activeChatOrder.id}`}
                                className="rounded-lg bg-white/6 hover:bg-white/12 border border-white/15 px-3 py-1.5 text-[11px] font-semibold text-[#D1CFE8] shrink-0 whitespace-nowrap"
                              >
                                {t('Update proof')}
                              </Link>
                            )}
                        </>
                      ) : (
                        <div className="flex items-center justify-between gap-3 w-full">
                          <span className="text-xs text-amber-200">
                            {t('Upload your Binance screenshot above to start chatting with the platform manager and receive your account credentials.')}
                          </span>
                          <Link
                            href={`/commande/${activeChatOrder.id}`}
                            className="rounded-full bg-[#8B5CF6]/20 hover:bg-[#8B5CF6]/35 border border-[#8B5CF6]/50 px-3 py-1 text-[11px] font-semibold text-white shrink-0"
                          >
                            {t('Send payment proof')}
                          </Link>
                        </div>
                      )}
                    </div>

                    {/* Transformed Post-Activation Access Banner inside Client Chat */}
                    {(activeChatOrder.status === 'Compte activé' ||
                      activeChatOrder.status === 'Livré') && (() => {
                      const orderSubs = subscriptions.filter(
                        (s) => s.orderId === activeChatOrder.id
                      );
                      const firstSub = orderSubs[0];
                      return (
                        <div className="px-5 py-3.5 border-b border-emerald-400/35 bg-gradient-to-r from-emerald-500/20 via-emerald-500/10 to-[#0D0B24] space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-display font-bold text-xs sm:text-sm text-emerald-200 flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                              <span>
                                {t('Account Activated — Your 12-Month Credentials Are Ready!')}
                              </span>
                            </p>
                            <button
                              type="button"
                              onClick={() => setActiveTab('abonnements')}
                              className="rounded-full bg-emerald-500/25 hover:bg-emerald-500/40 border border-emerald-400/50 px-3 py-1 text-[11px] font-bold text-emerald-100 cursor-pointer"
                            >
                              {t('View My Subscriptions')}
                            </button>
                          </div>
                          {firstSub &&
                            (firstSub.deliveredLogin ||
                              firstSub.deliveredSecret) && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {firstSub.deliveredLogin && (
                                  <div className="rounded-xl bg-[#070617]/85 border border-emerald-400/35 px-3 py-2 flex items-center justify-between gap-2 text-xs font-mono-tabular text-emerald-200">
                                    <span className="truncate">
                                      <strong className="text-[#A5A3C7]">
                                        {t('Code / Login:')}
                                      </strong>{' '}
                                      {firstSub.deliveredLogin}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        void navigator.clipboard?.writeText(
                                          firstSub.deliveredLogin ?? ''
                                        );
                                        showToast(
                                          t('{label} copied', {
                                            label: t('Code / Login:'),
                                          })
                                        );
                                      }}
                                      className="p-1 rounded bg-white/10 hover:bg-white/20 text-emerald-100 shrink-0 cursor-pointer"
                                    >
                                      <Copy className="w-3 h-3" />
                                    </button>
                                  </div>
                                )}
                                {firstSub.deliveredSecret && (
                                  <div className="rounded-xl bg-[#070617]/85 border border-emerald-400/35 px-3 py-2 flex items-center justify-between gap-2 text-xs font-mono-tabular text-emerald-200">
                                    <span className="truncate">
                                      <strong className="text-[#A5A3C7]">
                                        {t('Pass / PIN:')}
                                      </strong>{' '}
                                      {firstSub.deliveredSecret}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        void navigator.clipboard?.writeText(
                                          firstSub.deliveredSecret ?? ''
                                        );
                                        showToast(
                                          t('{label} copied', {
                                            label: t('Pass / PIN:'),
                                          })
                                        );
                                      }}
                                      className="p-1 rounded bg-white/10 hover:bg-white/20 text-emerald-100 shrink-0 cursor-pointer"
                                    >
                                      <Copy className="w-3 h-3" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}
                        </div>
                      );
                    })()}

                    {/* Messages List */}
                    <div className="p-5 space-y-4 max-h-[430px] overflow-y-auto bg-[#070617]/65">
                      {(activeChatOrder.chatMessages ?? []).length === 0 ? (
                        <div className="rounded-2xl bg-[#0D0B24] border border-white/10 p-5 text-center text-xs text-[#A5A3C7]">
                          {t('Start a conversation with the administrator below regarding order #{id}.', {
                            id: activeChatOrder.id,
                          })}
                        </div>
                      ) : (
                        (activeChatOrder.chatMessages ?? []).map((msg) => {
                          if (msg.sender === 'system') {
                            return (
                              <div key={msg.id} className="text-center space-y-2">
                                <span className="inline-block rounded-lg bg-[#8B5CF6]/15 border border-[#8B5CF6]/35 px-3.5 py-1 text-[11px] text-[#C4B5FD]">
                                  {tDynamic(msg.text)} · {msg.timestamp}
                                </span>
                                {msg.attachmentUrl && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setProofLightboxUrl(msg.attachmentUrl!)
                                    }
                                    className="block max-w-[200px] mx-auto rounded-xl overflow-hidden border border-white/15 cursor-zoom-in"
                                  >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={msg.attachmentUrl}
                                      alt={t('Payment proof')}
                                      referrerPolicy="no-referrer"
                                      className="w-full h-auto object-contain"
                                    />
                                  </button>
                                )}
                              </div>
                            );
                          }

                          const isClient = msg.sender === 'client';
                          return (
                            <div
                              key={msg.id}
                              className={`flex flex-col ${
                                isClient ? 'items-end' : 'items-start'
                              }`}
                            >
                              <span className="text-[11px] text-[#A5A3C7] mb-1 px-1">
                                {isClient
                                  ? user.name || t('You')
                                  : t('NEXORA Admin').replace(/\bNEXORA\b/gi, brandName)}
                                {' · '}
                                {msg.timestamp}
                              </span>
                              <div
                                className={`max-w-[90%] sm:max-w-[80%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                                  isClient
                                    ? 'nexora-btn-primary text-white rounded-br-sm'
                                    : 'bg-[#141136] border border-white/12 text-white/95 rounded-bl-sm'
                                }`}
                              >
                                <p>{tDynamic(msg.text)}</p>

                                {msg.guides && msg.guides.length > 0 && (
                                  <div className="mt-3 space-y-2.5">
                                    {msg.guides.map((guide, gIdx) => {
                                      const translatedGuideText = tDynamic(
                                        guide.guideText
                                      );
                                      return (
                                        <div
                                          key={`${guide.productName}-${gIdx}`}
                                          className="rounded-xl bg-[#070617]/90 border border-[#8B5CF6]/45 p-3 space-y-2"
                                        >
                                          <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-white/10">
                                            <p className="font-display font-bold text-xs text-white flex items-center gap-1.5">
                                              <BookOpen className="w-3.5 h-3.5 text-[#06B6DA]" />
                                              <span>
                                                {t('Activation guide — {name}', {
                                                  name: guide.productName,
                                                })}
                                              </span>
                                            </p>
                                            <button
                                              type="button"
                                              onClick={() => {
                                                navigator.clipboard?.writeText(
                                                  translatedGuideText
                                                );
                                                showToast(
                                                  t('Guide {name} copied', {
                                                    name: guide.productName,
                                                  })
                                                );
                                              }}
                                              className="inline-flex items-center gap-1 rounded-lg bg-white/8 hover:bg-white/15 border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-[#C4B5FD] cursor-pointer"
                                            >
                                              <Copy className="w-3 h-3" />
                                              <span>{t('Copy')}</span>
                                            </button>
                                          </div>
                                          {(guide.deliveredLogin ||
                                            guide.deliveredSecret) && (
                                            <div className="space-y-1.5">
                                              {guide.deliveredLogin && (
                                                <div className="rounded-lg bg-emerald-500/10 border border-emerald-400/30 px-2.5 py-1.5 flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-emerald-200">
                                                  <span className="truncate">
                                                    <strong>
                                                      {t('Username / Login:')}
                                                    </strong>{' '}
                                                    {guide.deliveredLogin}
                                                  </span>
                                                  <button
                                                    type="button"
                                                    onClick={() => {
                                                      navigator.clipboard?.writeText(
                                                        guide.deliveredLogin ?? ''
                                                      );
                                                      showToast(
                                                        t('{label} copied', {
                                                          label: t(
                                                            'Username / Login:'
                                                          ),
                                                        })
                                                      );
                                                    }}
                                                    aria-label={t('Copy')}
                                                    className="p-1 rounded bg-white/10 hover:bg-white/20 text-emerald-100 shrink-0 cursor-pointer"
                                                  >
                                                    <Copy className="w-3 h-3" />
                                                  </button>
                                                </div>
                                              )}
                                              {guide.deliveredSecret && (
                                                <div className="rounded-lg bg-emerald-500/10 border border-emerald-400/30 px-2.5 py-1.5 flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-emerald-200">
                                                  <span className="truncate">
                                                    <strong>
                                                      {t('Code / Pass:')}
                                                    </strong>{' '}
                                                    {guide.deliveredSecret}
                                                  </span>
                                                  <button
                                                    type="button"
                                                    onClick={() => {
                                                      navigator.clipboard?.writeText(
                                                        guide.deliveredSecret ?? ''
                                                      );
                                                      showToast(
                                                        t('{label} copied', {
                                                          label: t('Code / Pass:'),
                                                        })
                                                      );
                                                    }}
                                                    aria-label={t('Copy')}
                                                    className="p-1 rounded bg-white/10 hover:bg-white/20 text-emerald-100 shrink-0 cursor-pointer"
                                                  >
                                                    <Copy className="w-3 h-3" />
                                                  </button>
                                                </div>
                                              )}
                                            </div>
                                          )}
                                          <p className="text-xs text-[#E2E0F5] whitespace-pre-line">
                                            {translatedGuideText}
                                          </p>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                      <div ref={chatEndRef} />
                    </div>

                    {/* Context-Aware Quick Replies */}
                    <div className="px-5 pt-3 pb-1 border-t border-white/8 flex flex-wrap gap-2 bg-[#0D0B24]/80">
                      {(activeChatOrder.status === 'Compte activé' ||
                      activeChatOrder.status === 'Livré'
                        ? [
                            t('I need help with activation'),
                            t('How do I install on Smart TV?'),
                            t('Thank you, everything works great!'),
                          ]
                        : [
                            t('Here is my screenshot, please verify'),
                            t('When will I receive my credentials?'),
                            t('I need help with activation'),
                          ]
                      ).map((quick) => (
                        <button
                          key={quick}
                          type="button"
                          onClick={() =>
                            sendOrderChatMessage(
                              activeChatOrder.id,
                              quick,
                              'client'
                            )
                          }
                          className="rounded-full bg-white/6 hover:bg-[#8B5CF6]/25 border border-white/10 hover:border-[#8B5CF6]/45 px-3 py-1 text-[11px] text-[#D1CFE8] hover:text-white transition-colors cursor-pointer"
                        >
                          {quick}
                        </button>
                      ))}
                    </div>

                    {/* Real Client-to-Admin Composer */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!chatMessageInput.trim()) return;
                        sendOrderChatMessage(
                          activeChatOrder.id,
                          chatMessageInput.trim(),
                          'client'
                        );
                        setChatMessageInput('');
                      }}
                      className="p-4 bg-[#0D0B24] border-t border-white/10 flex items-center gap-3"
                    >
                      <input
                        type="text"
                        value={chatMessageInput}
                        onChange={(e) => setChatMessageInput(e.target.value)}
                        placeholder={t('Write your message to NEXORA Admin...').replace(/\bNEXORA\b/gi, brandName)}
                        className="flex-1 rounded-full bg-[#070617] border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
                      />
                      <button
                        type="submit"
                        disabled={!chatMessageInput.trim()}
                        className="nexora-btn-primary disabled:opacity-50 rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-2 cursor-pointer shrink-0"
                      >
                        <span>{t('Send')}</span>
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </>
                )}

                {proofLightboxUrl && (
                  <div
                    role="dialog"
                    aria-modal="true"
                    className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
                    onClick={() => setProofLightboxUrl(null)}
                  >
                    <div
                      className="relative max-w-3xl w-full rounded-2xl bg-[#0D0B24] border border-white/15 p-3 space-y-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-between px-2">
                        <span className="text-xs font-semibold text-white">
                          {t('Payment proof')}
                        </span>
                        <button
                          type="button"
                          onClick={() => setProofLightboxUrl(null)}
                          className="rounded-lg bg-white/10 hover:bg-white/20 p-1.5 text-white cursor-pointer"
                          aria-label={t('Close')}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={proofLightboxUrl}
                        alt={t('Payment proof')}
                        referrerPolicy="no-referrer"
                        className="w-full max-h-[78vh] object-contain rounded-xl bg-[#070617]"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* MODULE 2: OTHER SERVICES */}
            {activeTab === 'services' && (
              <div className="rounded-3xl nexora-glass border border-white/10 p-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#C4B5FD]">
                      <Layers className="w-4 h-4" />
                      <span>{t('Complete NEXORA Catalog').replace(/\bNEXORA\b/gi, brandName)}</span>
                    </div>
                    <h2 className="mt-1 font-display font-bold text-xl text-white">
                      {t('Other Services & Subscriptions (12 Months)')}
                    </h2>
                    <p className="text-xs text-[#A5A3C7] mt-0.5">
                      {t('Discover all available subscriptions and add a new service directly to your account.')}
                    </p>
                  </div>
                  <Link
                    href="/boutique"
                    className="text-xs font-semibold text-[#C4B5FD] hover:text-white inline-flex items-center gap-1"
                  >
                    <span>{t('Open full shop')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* VIP Client Promo Codes from Admin / MongoDB */}
                {(() => {
                  const activePromos = (paymentConfig.promoCodes ?? []).filter(
                    (p) => p.active && p.code.trim().length > 0
                  );
                  if (activePromos.length === 0) return null;
                  return (
                    <div className="rounded-2xl bg-gradient-to-r from-[#8B5CF6]/20 via-[#3B82F6]/15 to-emerald-500/15 border border-[#8B5CF6]/45 p-4 sm:p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-display font-bold text-sm sm:text-base text-white flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-[#C4B5FD]" />
                            <span>
                              {t('Exclusive VIP Client Promo Codes')}
                            </span>
                          </p>
                          <p className="text-xs text-[#D1CFE8] mt-0.5">
                            {t(
                              'Because you are a valued {brand} client, enjoy these active discount codes on your next subscription or renewal!',
                              { brand: brandName }
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2.5">
                        {activePromos.map((rule) => (
                          <div
                            key={rule.code}
                            className="inline-flex items-center gap-2.5 rounded-xl bg-[#070617]/90 border border-[#8B5CF6]/40 px-3.5 py-2"
                          >
                            <div>
                              <span className="font-mono-tabular font-bold text-xs text-white tracking-wider">
                                {rule.code}
                              </span>
                              <span className="ml-2 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                                -{rule.discountPercent}%
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                void navigator.clipboard
                                  ?.writeText(rule.code)
                                  .catch(() => undefined);
                                applyPromoCode(rule.code);
                                showToast(
                                  t('Promo code {code} copied & applied!', {
                                    code: rule.code,
                                  })
                                );
                              }}
                              className="rounded-lg bg-[#8B5CF6]/25 hover:bg-[#8B5CF6]/45 border border-[#8B5CF6]/50 px-2.5 py-1 text-[11px] font-semibold text-[#E9D5FF] transition-colors cursor-pointer"
                            >
                              {t('Copy & Apply')}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {products.map((product) => {
                    const alreadyOwned = activeOwnedProductIds.has(product.id);
                    const loc = localizeProduct(product);
                    return (
                      <div
                        key={product.id}
                        className="rounded-2xl bg-[#070617]/90 border border-white/10 hover:border-[#8B5CF6]/50 transition-all overflow-hidden flex flex-col justify-between"
                      >
                        <div>
                          <div className="relative h-44 w-full bg-[#050510] border-b border-white/10">
                            <BrandArtwork
                              brand={product.brand}
                              variant="card"
                              imageUrl={product.imageUrl}
                              customTitle={product.customTitle ?? product.name}
                              customAccent={product.customAccent}
                            />
                            {alreadyOwned ? (
                              <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-[11px] font-bold text-emerald-200 backdrop-blur-md">
                                <CheckCircle2 className="w-3 h-3" />
                                {t('Already active on your account')}
                              </span>
                            ) : product.badge ? (
                              <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#8B5CF6]/85 text-[11px] font-bold text-white">
                                {tStatus(product.badge)}
                              </span>
                            ) : null}
                          </div>

                          <div className="p-4 space-y-2.5">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <h3 className="font-display font-bold text-base text-white">
                                  {product.name}
                                </h3>
                                <p className="text-xs text-[#A5A3C7]">
                                  {loc.shortTagline}
                                </p>
                              </div>
                              <div className="text-right shrink-0">
                                <span className="font-mono-tabular font-extrabold text-lg text-white">
                                  {product.startingPriceUsdt} $
                                </span>
                                <span className="block text-[10px] text-emerald-300 font-semibold">
                                  {t('12 Months · Available')}
                                </span>
                              </div>
                            </div>

                            <ul className="space-y-1 text-[11px] text-[#D1CFE8]">
                              {loc.features.slice(0, 2).map((feat) => (
                                <li
                                  key={feat}
                                  className="flex items-start gap-1.5"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] shrink-0 mt-0.5" />
                                  <span className="line-clamp-1">{feat}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <div className="p-4 pt-0 flex flex-wrap gap-2">
                          <Link
                            href={`/checkout?product=${product.id}`}
                            className="flex-1 nexora-btn-primary rounded-full py-2.5 px-4 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                          >
                            <span>{t('Buy · 12 Months')}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => addToCart(product, '12m')}
                            className="rounded-full bg-white/8 hover:bg-white/15 border border-white/15 py-2.5 px-3.5 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <ShoppingCart className="w-3.5 h-3.5 text-[#C4B5FD]" />
                            <span>{t('Cart')}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* MODULE 3: COMPLAINTS & SUPPORT ADMIN (Auto-routed to /admin) */}
            {activeTab === 'reclamations' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleComplaintSubmit}
                  className="rounded-3xl nexora-glass border border-amber-400/35 p-6 sm:p-7 space-y-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center shrink-0">
                      <MessageSquareWarning className="w-5 h-5 text-amber-300" />
                    </div>
                    <div>
                      <h2 className="font-display font-bold text-xl text-white">
                        {t('Report an issue to the Administrator')}
                      </h2>
                      <p className="text-xs text-[#A5A3C7] mt-0.5">
                        {t('Your complaint is automatically sent to the Admin panel so they can act immediately on your activated account.')}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
                        {t('Affected subscription *')}
                      </label>
                      <select
                        value={selectedSubId || subscriptions[0]?.id || ''}
                        onChange={(e) => setSelectedSubId(e.target.value)}
                        className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-[#8B5CF6]"
                      >
                        {subscriptions.length === 0 ? (
                          <option value="">{t('No active subscription')}</option>
                        ) : (
                          subscriptions.map((sub) => (
                            <option key={sub.id} value={sub.id}>
                              {sub.productName} (#{sub.orderId} ·{' '}
                              {tStatus(sub.status)})
                            </option>
                          ))
                        )}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
                        {t('Issue type *')}
                      </label>
                      <select
                        value={complaintCategory}
                        onChange={(e) =>
                          setComplaintCategory(
                            e.target.value as ComplaintCategory
                          )
                        }
                        className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-[#8B5CF6]"
                      >
                        {COMPLAINT_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {tStatus(cat)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
                      {t('Issue subject *')}
                    </label>
                    <input
                      type="text"
                      required
                      value={complaintSubject}
                      onChange={(e) => setComplaintSubject(e.target.value)}
                      placeholder={t('E.g.: Freeze on sports channels / Xtream code blocked')}
                      className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
                      {t('Issue details *')}
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={complaintMessage}
                      onChange={(e) => setComplaintMessage(e.target.value)}
                      placeholder={t('Describe precisely the issue encountered, your device or app...')}
                      className="w-full min-h-[100px] resize-y rounded-xl bg-[#070617]/90 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
                    />
                  </div>

                  {complaintFeedback && (
                    <div
                      className={`rounded-xl border p-3 text-xs font-medium ${
                        complaintFeedback.ok
                          ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                          : 'bg-rose-500/15 border-rose-400/40 text-rose-200'
                      }`}
                    >
                      {complaintFeedback.text}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={subscriptions.length === 0}
                    className="nexora-btn-primary disabled:opacity-50 rounded-full px-6 py-3 text-sm font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>{t('Send to Administrator')}</span>
                  </button>
                </form>

                {/* Client Complaint History */}
                <div className="rounded-3xl bg-[#0D0B24] border border-white/10 p-6 space-y-4">
                  <h3 className="font-display font-bold text-lg text-white">
                    {t('My Complaint History ({count})', {
                      count: clientComplaints.length,
                    })}
                  </h3>

                  {clientComplaints.length === 0 ? (
                    <p className="text-xs text-[#A5A3C7]">
                      {t('No complaints submitted yet.')}
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {clientComplaints.map((rec) => (
                        <div
                          key={rec.id}
                          className="rounded-2xl bg-[#070617]/85 border border-white/10 p-4 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono-tabular text-xs font-bold text-[#C4B5FD]">
                                {rec.id}
                              </span>
                              <span className="text-xs font-semibold text-white">
                                {rec.productName} (#{rec.orderId})
                              </span>
                              <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/8 text-[#D1CFE8]">
                                {tStatus(rec.category)}
                              </span>
                            </div>
                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                                rec.status === 'Résolu'
                                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                                  : rec.status === 'En cours'
                                    ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-300'
                                    : 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                              }`}
                            >
                              {tStatus(rec.status)}
                            </span>
                          </div>

                          <p className="font-semibold text-sm text-white">
                            {tDynamic(rec.subject)}
                          </p>
                          <p className="text-xs text-[#C7C5E2] whitespace-pre-line">
                            {tDynamic(rec.message)}
                          </p>
                          <p className="text-[11px] text-[#A5A3C7]">
                            {t('Sent on {date}', { date: rec.createdAt })}
                          </p>

                          {rec.adminReply && (
                            <div className="mt-2 rounded-xl bg-emerald-500/10 border border-emerald-400/30 p-3 space-y-1">
                              <p className="text-[11px] font-bold text-emerald-300">
                                {t('NEXORA Administrator Reply').replace(/\bNEXORA\b/gi, brandName)}{' '}
                                {rec.repliedAt ? `· ${rec.repliedAt}` : ''}
                              </p>
                              <p className="text-xs text-white whitespace-pre-line">
                                {tDynamic(rec.adminReply)}
                              </p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* MODULE 4: MY ORDERS */}
            {activeTab === 'commandes' && (
              <div className="rounded-3xl nexora-glass border border-white/10 p-6 sm:p-8">
                <div className="flex items-center justify-between gap-4 mb-5">
                  <h2 className="font-display font-bold text-xl text-white">
                    {t('Order History ({count})', {
                      count: clientOrders.length,
                    })}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('services')}
                    className="text-xs font-semibold text-[#C4B5FD] hover:text-white cursor-pointer"
                  >
                    {t('+ New subscription')}
                  </button>
                </div>

                {clientOrders.length === 0 ? (
                  <p className="text-xs text-[#A5A3C7]">
                    {t('No orders associated with {email}.', {
                      email: user.email,
                    })}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {clientOrders.map((order) => {
                      const isDone =
                        order.status === 'Compte activé' ||
                        order.status === 'Livré';
                      const needsProof = !order.proofImageUrl && !isDone;
                      return (
                        <div
                          key={order.id}
                          className="rounded-2xl bg-[#070617]/85 border border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="font-mono-tabular text-xs font-bold text-[#C4B5FD]">
                                #{order.id}
                              </span>
                              <span className="text-xs text-[#A5A3C7]">
                                {order.date}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-lg border ${
                                  isDone
                                    ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                                    : needsProof
                                      ? 'bg-amber-500/15 border-amber-400/35 text-amber-200'
                                      : 'bg-[#8B5CF6]/15 border-[#8B5CF6]/40 text-[#C4B5FD]'
                                }`}
                              >
                                {isDone ? (
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                ) : (
                                  <Clock className="w-3.5 h-3.5" />
                                )}
                                <span>{tStatus(order.status)}</span>
                              </span>
                            </div>
                            <p className="mt-1.5 font-display font-semibold text-sm text-white">
                              {tDynamic(order.itemsSummary)}
                            </p>
                            <p className="mt-1 text-xs text-[#A5A3C7]">
                              {tDynamic(order.paymentMethod)} ·{' '}
                              {tDynamic(order.deliveryNote)}
                            </p>
                          </div>

                          <div className="text-left sm:text-right shrink-0 space-y-2">
                            <div>
                              <span className="block text-[11px] text-[#A5A3C7]">
                                {t('Amount paid')}
                              </span>
                              <span className="block font-mono-tabular font-bold text-lg text-white">
                                {order.totalUsdt} $
                              </span>
                            </div>
                            <div className="flex flex-wrap sm:justify-end items-center gap-2.5">
                              {needsProof ? (
                                <Link
                                  href={`/commande/${order.id}`}
                                  className="nexora-btn-primary rounded-full px-3.5 py-1.5 text-xs font-semibold text-white inline-flex items-center gap-1"
                                >
                                  <span>{t('Send payment proof')}</span>
                                  <ArrowRight className="w-3 h-3" />
                                </Link>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedChatOrderId(order.id);
                                      setActiveTab('chat');
                                    }}
                                    className="text-xs font-semibold text-emerald-300 hover:text-white underline underline-offset-2 cursor-pointer"
                                  >
                                    {t('Chat with Admin →')}
                                  </button>
                                  <Link
                                    href={`/commande/${order.id}`}
                                    className="inline-block text-xs font-semibold text-[#C4B5FD] hover:text-white underline underline-offset-2"
                                  >
                                    {t('Order & proof →')}
                                  </Link>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* MODULE 5: SETTINGS */}
            {activeTab === 'parametres' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateUserProfile({
                    name: (editName ?? user.name).trim() || user.name,
                    telegram: (editTelegram ?? user.telegram ?? '').trim(),
                    preferredNetwork: editNetwork ?? user.preferredNetwork,
                  });
                }}
                className="rounded-3xl nexora-glass border border-white/10 p-6 sm:p-8 space-y-5"
              >
                <h2 className="font-display font-bold text-xl text-white">
                  {t('Account Settings')}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
                      {t('Display name')}
                    </label>
                    <input
                      type="text"
                      value={editName ?? user.name}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#8B5CF6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
                      {t('Telegram or WhatsApp (optional)')}
                    </label>
                    <input
                      type="text"
                      value={editTelegram ?? user.telegram ?? ''}
                      onChange={(e) => setEditTelegram(e.target.value)}
                      placeholder={t('@username or +1...')}
                      className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-[#A5A3C7]/60 focus:outline-none focus:border-[#8B5CF6]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#D1CFE8] mb-1.5">
                      {t('Default payment network ($)')}
                    </label>
                    <select
                      value={editNetwork ?? user.preferredNetwork}
                      onChange={(e) =>
                        setEditNetwork(
                          e.target.value as 'TRC20' | 'Binance Pay' | 'BEP20'
                        )
                      }
                      className="w-full rounded-xl bg-[#070617]/90 border border-white/15 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#8B5CF6]"
                    >
                      <option value="Binance Pay">{t('Binance Pay')}</option>
                      <option value="BEP20">{t('BEP20 (BSC) ($)')}</option>
                      {user.preferredNetwork === 'TRC20' && (
                        <option value="TRC20">{t('TRC20 ($)')}</option>
                      )}
                    </select>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#070617]/80 border border-white/10 p-4 flex items-center gap-3 text-xs text-[#A5A3C7]">
                  <Wallet className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span>
                    {t('Email linked to your subscriptions:')}{' '}
                    <strong className="text-white">{user.email}</strong>
                  </span>
                </div>

                <button
                  type="submit"
                  className="nexora-btn-primary rounded-full px-6 py-3 text-sm font-semibold text-white cursor-pointer"
                >
                  {t('Save changes')}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

function AccountWrapper() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') as AccountTab | null;
  const initialOrderId = searchParams.get('order') ?? '';
  return (
    <AccountContent
      key={`${initialTab ?? 'abonnements'}__${initialOrderId}`}
      initialTab={initialTab}
      initialOrderId={initialOrderId}
    />
  );
}

function AccountFallback() {
  const { t } = useLanguage();
  return (
    <main className="flex-1 bg-[#070617] py-14 text-center text-sm text-[#A5A3C7]">
      {t('Loading your client area...')}
    </main>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<AccountFallback />}>
      <AccountWrapper />
    </Suspense>
  );
}
