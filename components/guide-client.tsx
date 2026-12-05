'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Cpu,
  Laptop,
  Monitor,
  ShieldCheck,
  Smartphone,
  Tv,
  Wallet,
} from 'lucide-react';
import { NexoraMark } from '@/components/brand-artwork';
import { useLanguage } from '@/context/language-context';
import { useStore } from '@/context/store-context';

const GUIDE_FAQS = [
  {
    q: 'How long does payment verification take after uploading my screenshot?',
    a: 'Once you transfer the exact $ amount via Binance Pay or BEP20 (BSC) and upload your screenshot, admin verification takes up to 24 hours maximum. Your login credentials, code, and setup guide then unlock inside your Client Area.',
  },
  {
    q: 'What is the easiest way to log in: Xtream Codes API or M3U link?',
    a: 'Xtream Codes API is recommended on IPTV Smarters Pro, TiviMate, and XCIPTV because it separates Server URL, Username, and Password for faster loading, automatic EPG program guides, and Catch-Up.',
  },
  {
    q: 'Can I renew my existing 12-month IPTV subscription from the Client Area?',
    a: 'Yes. Inside your Client Area under My Subscriptions, you can trigger a direct renewal order before expiry and chat directly with the store administrator.',
  },
  {
    q: 'Which internet speed is recommended for 4K Ultra HD channels?',
    a: 'At least 10 Mbps for Full HD channels and 25 Mbps or higher (ideally via Ethernet cable or 5 GHz Wi-Fi) for buffer-free 4K Ultra HD and 60fps live sports.',
  },
];

export function GuideClient() {
  const { paymentConfig } = useStore();
  const { t } = useLanguage();
  const brandName = (paymentConfig.siteName || 'Maxxstram').trim() || 'Maxxstram';
  const [openFaq, setOpenFaq] = useState<number>(0);

  const xtreamSteps = [
    {
      step: '01',
      title: t('Install a compatible IPTV player app'),
      desc: t(
        'Download IPTV Smarters Pro, TiviMate, XCIPTV, or IBO Player on your Smart TV, Android TV, FireStick, Mi Box, phone, or PC.'
      ),
    },
    {
      step: '02',
      title: t('Choose Login with Xtream Codes API or M3U'),
      desc: t(
        'Open the app and select Xtream Codes API (recommended for instant EPG & VOD categories) or Load Your Playlist URL (M3U).'
      ),
    },
    {
      step: '03',
      title: t('Copy credentials from your Client Area'),
      desc: t(
        'Open My Subscriptions in your Maxxstram Client Area after admin validation (within 24h max) to copy your Server URL, Username, Password, or Activation Code.'
      ).replace(/Maxxstram/g, brandName),
    },
    {
      step: '04',
      title: t('Refresh channels, Sports & 4K VOD'),
      desc: t(
        'Save your profile and let the Live TV, Sports, and VOD library synchronize. Need help? Use the live Admin Chat right inside your Client Area.'
      ),
    },
  ];

  const deviceCompatibility = [
    {
      device: t('Samsung & LG Smart TVs (Tizen / webOS)'),
      apps: 'IBO Player, IPTV Smarters Pro, SmartOne IPTV',
      format: 'Xtream Codes API / M3U / MAC',
      icon: Tv,
    },
    {
      device: t('Android TV, Xiaomi Mi Box & Google TV'),
      apps: 'TiviMate, IPTV Smarters Pro, XCIPTV, Dedicated APK',
      format: 'Xtream Codes API / Activation Code',
      icon: Cpu,
    },
    {
      device: t('Amazon Fire TV Stick & Fire TV'),
      apps: 'Downloader App -> TiviMate / IPTV Smarters Pro',
      format: 'Xtream Codes API / M3U',
      icon: Monitor,
    },
    {
      device: t('iPhone, iPad, Apple TV & Android Phones'),
      apps: 'Smarters Player Lite, GSE Smart IPTV, Televizo',
      format: 'Xtream Codes API / M3U',
      icon: Smartphone,
    },
    {
      device: t('Windows PC & macOS'),
      apps: 'VLC Media Player, IPTV Smarters Desktop, MyIPTV Player',
      format: 'M3U Playlist / Xtream API',
      icon: Laptop,
    },
  ];

  return (
    <main className="flex-1 bg-[#070617] py-10 lg:py-12 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-full bg-[radial-gradient(closest-side,rgba(6,182,218,0.18),transparent)]"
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
          <span className="text-white font-medium">{t('Setup Guide')}</span>
        </nav>

        {/* Hero Header */}
        <header className="rounded-3xl nexora-glass border border-white/10 p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2.5 mb-3">
                <NexoraMark size="sm" />
                <span className="text-xs font-semibold uppercase tracking-wider text-[#67E8F9]">
                  {t('Installation, Payment & Activation Guide')} · {brandName}
                </span>
              </div>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.1] text-white tracking-tight">
                {t('How to Install & Activate Your 12-Month IPTV Subscription')}
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[#D1CFE8] leading-relaxed">
                {t(
                  'Complete step-by-step guide for Xtream Codes API, M3U playlists, Smart TVs, Xiaomi Mi Box, Fire TV Stick, Binance Pay checkout, and 24h max Client Area activation.'
                )}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/comparatif"
                className="inline-flex items-center gap-2 rounded-full bg-white/8 hover:bg-white/15 border border-white/15 px-5 py-2.5 text-xs font-semibold text-white transition-colors"
              >
                <span>{t('Compare All 9 Plans')}</span>
              </Link>
              <Link
                href="/boutique"
                className="inline-flex items-center gap-2 rounded-full nexora-btn-primary px-5 py-2.5 text-xs font-semibold text-white"
              >
                <span>{t('Choose Your Subscription')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </header>

        {/* Payment & 24h Max Verification Workflow */}
        <section
          aria-labelledby="payment-workflow-heading"
          className="rounded-3xl bg-[#0D0B24] border border-white/10 p-6 sm:p-7 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                id="payment-workflow-heading"
                className="font-display font-bold text-xl sm:text-2xl text-white flex items-center gap-2"
              >
                <Wallet className="w-5 h-5 text-[#F59E0B]" />
                <span>{t('Binance Pay & BEP20 (BSC) Payment + 24h Max Verification')}</span>
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#A5A3C7]">
                {t(
                  'Transparent order validation with instant Client Area tracking and direct Admin Chat.'
                )}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-3 py-1 text-xs font-semibold text-emerald-300">
              <Clock className="w-3.5 h-3.5" />
              <span>{t('Max 24h verification')}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#070617]/90 border border-white/10 p-5">
              <span className="font-mono-tabular text-xs font-bold text-[#F59E0B]">
                {t('STEP {step}', { step: '01' })}
              </span>
              <h3 className="mt-1.5 font-display font-bold text-base text-white">
                {t('Pay exact $ amount via Binance Pay or BEP20')}
              </h3>
              <p className="mt-2 text-xs text-[#A5A3C7] leading-relaxed">
                {t(
                  'Scan the Binance Pay QR Code / enter Pay ID, or send via BNB Smart Chain (BEP20 / BSC) for fast, low-fee confirmation.'
                )}
              </p>
            </div>

            <div className="rounded-2xl bg-[#070617]/90 border border-white/10 p-5">
              <span className="font-mono-tabular text-xs font-bold text-[#8B5CF6]">
                {t('STEP {step}', { step: '02' })}
              </span>
              <h3 className="mt-1.5 font-display font-bold text-base text-white">
                {t('Upload your payment screenshot on the order page')}
              </h3>
              <p className="mt-2 text-xs text-[#A5A3C7] leading-relaxed">
                {t(
                  'Attach your transfer screenshot (and optional TXID). Our admin verifies your order within 24 hours maximum.'
                )}
              </p>
            </div>

            <div className="rounded-2xl bg-[#070617]/90 border border-white/10 p-5">
              <span className="font-mono-tabular text-xs font-bold text-[#10B981]">
                {t('STEP {step}', { step: '03' })}
              </span>
              <h3 className="mt-1.5 font-display font-bold text-base text-white">
                {t('Access unlocked in your Client Area')}
              </h3>
              <p className="mt-2 text-xs text-[#A5A3C7] leading-relaxed">
                {t(
                  'Your Xtream Codes credentials, subscription code, setup instructions, renewal link, and Admin chat appear immediately upon approval.'
                )}
              </p>
            </div>
          </div>
        </section>

        {/* Universal 4-Step Xtream / M3U Setup */}
        <section
          id="xtream-steps"
          aria-labelledby="xtream-steps-heading"
          className="rounded-3xl nexora-glass border border-white/10 p-6 sm:p-7 space-y-5"
        >
          <div>
            <h2
              id="xtream-steps-heading"
              className="font-display font-bold text-xl sm:text-2xl text-white"
            >
              {t('4-Step Universal Xtream Codes & M3U Setup')}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#A5A3C7]">
              {t(
                'Applies to MovieTop IPTV, Shark IPTV 4K, Alpha ACs, Sonic TV, SmartX2 4K, Matador Pro, Xstream IPTV, MMTV, and Mi Star IPTV.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {xtreamSteps.map((s) => (
              <div
                key={s.step}
                className="rounded-2xl bg-[#0D0B24] border border-white/10 p-5"
              >
                <span className="font-mono-tabular text-xs font-bold text-[#06B6DA]">
                  {t('STEP {step}', { step: s.step })}
                </span>
                <h3 className="mt-1.5 font-display font-bold text-sm sm:text-base text-white">
                  {s.title}
                </h3>
                <p className="mt-2 text-xs text-[#D1CFE8] leading-relaxed">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Device Compatibility Table */}
        <section
          id="setup-guide"
          aria-labelledby="device-matrix-heading"
          className="rounded-3xl nexora-glass border border-white/10 p-6 sm:p-7 space-y-5"
        >
          <div>
            <h2
              id="device-matrix-heading"
              className="font-display font-bold text-xl sm:text-2xl text-white"
            >
              {t('Recommended Apps by Device')}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#A5A3C7]">
              {t(
                'Check the best IPTV player app and login format for your TV, streaming box, phone, or computer.'
              )}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-[#A5A3C7]">
                  <th scope="col" className="py-3 pr-4 font-semibold">
                    {t('Device Platform')}
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    {t('Recommended Player Apps')}
                  </th>
                  <th scope="col" className="py-3 pl-4 font-semibold">
                    {t('Supported Login Method')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {deviceCompatibility.map((row) => {
                  const Icon = row.icon;
                  return (
                    <tr key={row.device} className="hover:bg-white/[0.03]">
                      <td className="py-3.5 pr-4 font-display font-bold text-white">
                        <span className="inline-flex items-center gap-2.5">
                          <Icon className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                          <span>{row.device}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[#D1CFE8]">{row.apps}</td>
                      <td className="py-3.5 pl-4 font-mono-tabular text-[#67E8F9] whitespace-nowrap">
                        {row.format}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-emerald-100">
              <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" />
              <span>
                {t(
                  'Need device-specific assistance? Open your Client Area and message the Admin Chat 24/7.'
                )}
              </span>
            </div>
            <Link
              href="/compte"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white underline underline-offset-4"
            >
              <ShieldCheck className="w-4 h-4 text-[#10B981]" />
              <span>{t('Open Client Area')}</span>
            </Link>
          </div>
        </section>

        {/* Guide FAQ */}
        <section
          id="faq"
          aria-labelledby="guide-faq-heading"
          className="max-w-4xl mx-auto space-y-4"
        >
          <h2
            id="guide-faq-heading"
            className="font-display font-bold text-2xl text-white text-center"
          >
            {t('Setup & Verification FAQ')}
          </h2>

          <div className="space-y-3">
            {GUIDE_FAQS.map((item, idx) => {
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
