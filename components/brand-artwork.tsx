'use client';

import React from 'react';
import Image from 'next/image';
import {
  Play,
  Sparkles,
  Wifi,
} from 'lucide-react';
import { BrandKey } from '@/lib/data';
import { useLanguage } from '@/context/language-context';
import { useStore } from '@/context/store-context';

const BRAND_IMAGE_MAP: Partial<Record<BrandKey, string>> = {
  movietop: '/assets/aistudio/IMG-20261129-WA0002_47c96d5b.jpg',
  alpha: '/assets/aistudio/IMG-20261129-WA0001_eb4cb7a7.jpg',
  'alpha-acs': '/assets/aistudio/IMG-20261204-WA0000_6ffd117b.jpg',
  shark: '/assets/aistudio/IMG-20261203-WA0007_1__04da327a.jpg',
  sonic: '/assets/aistudio/IMG-20261130-WA0000_1__b400e4bd.jpg',
  streamx2: '/assets/aistudio/IMG-20261202-WA0001_4ac39231.jpg',
  exstrem: '/assets/aistudio/IMG-20261202-WA0005_ea5c3829.jpg',
  smartx2: '/assets/aistudio/IMG-20261202-WA0006_695fab10.jpg',
  'smartx2-4k': '/assets/aistudio/IMG-20261203-WA0004_39de995f.jpg',
  matador: '/assets/aistudio/IMG-20261203-WA0011_b2932187.jpg',
  xstream: '/assets/aistudio/IMG-20261203-WA0010_283b9b2b.jpg',
  mmtv: '/assets/aistudio/IMG-20261203-WA0009_cb82c282.jpg',
  mistar: '/assets/aistudio/IMG-20261203-WA0008_1f863e55.jpg',
};

function AdaptiveProductImage({
  src,
  alt,
  isDetail,
}: {
  src: string;
  alt: string;
  isDetail: boolean;
}) {
  const isLocalAsset = src.startsWith('/') && !src.startsWith('//');

  return (
    <div className="relative w-full h-full overflow-hidden bg-[radial-gradient(circle_at_50%_40%,rgba(139,92,246,0.22),rgba(6,182,218,0.08)_55%,#070617_95%)] select-none flex items-center justify-center">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#070617]/70 via-transparent to-[#070617]/30 pointer-events-none"
      />

      <div className="relative w-full h-full flex items-center justify-center">
        {isLocalAsset ? (
          <Image
            src={src}
            alt={alt}
            fill
            quality={78}
            sizes={
              isDetail
                ? '(max-width: 1024px) 100vw, 680px'
                : '(max-width: 768px) 100vw, 420px'
            }
            referrerPolicy="no-referrer"
            className="object-contain"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        )}
      </div>
    </div>
  );
}

export function NexoraMark({
  size = 'md',
  logoUrl,
}: {
  size?: 'sm' | 'md' | 'lg';
  logoUrl?: string;
}) {
  const { paymentConfig } = useStore();
  const [failedLogoUrl, setFailedLogoUrl] = React.useState<string>('');
  const dim =
    size === 'sm'
      ? 'w-[50px] h-7'
      : size === 'lg'
        ? 'w-[88px] h-12'
        : 'w-16 h-9';
  const imgSizes = size === 'sm' ? '72px' : size === 'lg' ? '120px' : '96px';

  const resolvedLogo = (
    logoUrl !== undefined
      ? logoUrl
      : (paymentConfig.siteLogoUrl ?? '/assets/aistudio/IMG-20261203-WA0016_1__8485a017.jpg')
  ).trim();
  const brandName = (paymentConfig.siteName || 'Maxxstram').trim() || 'Maxxstram';
  const isLocalLogo = resolvedLogo.startsWith('/') && !resolvedLogo.startsWith('//');

  if (resolvedLogo && failedLogoUrl !== resolvedLogo) {
    return (
      <div
        className={`relative ${dim} flex items-center justify-center shrink-0 rounded-xl overflow-hidden bg-[#090322] border border-[#8B5CF6]/45 shadow-[0_0_18px_rgba(139,92,246,0.32)]`}
      >
        {isLocalLogo ? (
          <Image
            src={resolvedLogo}
            alt={brandName}
            fill
            priority
            quality={85}
            sizes={imgSizes}
            referrerPolicy="no-referrer"
            onError={() => setFailedLogoUrl(resolvedLogo)}
            className="object-contain"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={resolvedLogo}
            alt={brandName}
            referrerPolicy="no-referrer"
            onError={() => setFailedLogoUrl(resolvedLogo)}
            className="w-full h-full object-contain"
          />
        )}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`relative ${dim} flex items-center justify-center shrink-0`}
    >
      {/* Ambient glow */}
      <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-[#8B5CF6]/45 via-[#6366F1]/35 to-[#06B6DA]/40 blur-md" />
      <div className="relative w-full h-full flex items-center justify-between px-[16%] py-[14%]">
        {/* Left pillar */}
        <span className="w-[22%] h-full rounded-sm bg-gradient-to-b from-[#A78BFA] via-[#8B5CF6] to-[#6366F1] shadow-[0_0_12px_rgba(139,92,246,0.7)] -skew-x-6" />
        {/* Diagonal bridge */}
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[24%] h-[96%] rounded-sm bg-gradient-to-b from-[#06B6DA] via-[#3B82F6] to-[#8B5CF6] -rotate-[28deg] shadow-[0_0_14px_rgba(6,182,218,0.65)]" />
        {/* Right pillar */}
        <span className="w-[22%] h-full rounded-sm bg-gradient-to-b from-[#38BDF8] via-[#3B82F6] to-[#6366F1] shadow-[0_0_12px_rgba(59,130,246,0.7)] -skew-x-6" />
      </div>
    </div>
  );
}

export function BrandArtwork({
  brand,
  variant = 'card',
  imageUrl,
  customTitle,
  customAccent = 'purple',
}: {
  brand: BrandKey;
  variant?: 'card' | 'hero' | 'detail';
  imageUrl?: string;
  customTitle?: string;
  customAccent?: 'purple' | 'blue' | 'emerald' | 'amber' | 'rose' | 'cyan';
}) {
  const { t } = useLanguage();
  const { paymentConfig } = useStore();
  const dynamicBrand = (paymentConfig.siteName || 'Maxxstram').trim() || 'Maxxstram';
  const isHero = variant === 'hero';
  const isDetail = variant === 'detail';
  const resolvedImage = imageUrl || BRAND_IMAGE_MAP[brand];

  if (resolvedImage) {
    return (
      <AdaptiveProductImage
        key={resolvedImage}
        src={resolvedImage}
        alt={
          customTitle?.trim()
            ? `${customTitle.trim()} — 12-Month IPTV Subscription`
            : '12-Month 4K IPTV Subscription'
        }
        isDetail={isDetail}
      />
    );
  }

  switch (brand) {
    case 'iptv':
      return (
        <div
          className={`relative w-full h-full overflow-hidden flex flex-col items-center justify-center select-none ${
            isHero
              ? 'bg-gradient-to-br from-[#131942] via-[#0D1333] to-[#08091E]'
              : 'bg-[radial-gradient(circle_at_50%_40%,rgba(59,130,246,0.34),rgba(11,13,38,0.96)_74%)]'
          }`}
        >
          <div className="absolute top-3 right-3 text-[#06B6DA]/30 pointer-events-none">
            <Wifi className="w-5 h-5" />
          </div>
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-36 h-16 bg-[#3B82F6]/30 blur-2xl pointer-events-none" />
          <div className={`flex items-center ${isDetail ? 'gap-4' : 'gap-2.5'}`}>
            <div
              className={`relative flex items-center justify-center rounded-2xl bg-gradient-to-br from-[#06B6DA] via-[#3B82F6] to-[#6366F1] shadow-[0_0_24px_rgba(6,182,218,0.5)] ${
                isDetail ? 'w-16 h-16' : isHero ? 'w-12 h-12' : 'w-11 h-11'
              }`}
            >
              <Play
                className={`text-white fill-white translate-x-0.5 ${
                  isDetail ? 'w-8 h-8' : 'w-6 h-6'
                }`}
              />
            </div>
            <div className="flex flex-col leading-none">
              <span
                className={`font-display font-extrabold tracking-tight text-white ${
                  isDetail ? 'text-2xl' : isHero ? 'text-xl' : 'text-lg'
                }`}
              >
                {customTitle?.trim() || 'IPTV'}
              </span>
              <span
                className={`font-display font-medium text-[#A5B4FC] ${
                  isDetail ? 'text-lg' : 'text-sm'
                }`}
              >
                {t('12 Months')}
              </span>
            </div>
          </div>
        </div>
      );

    case 'custom':
    default: {
      const accentMap = {
        purple: {
          bg: 'bg-[radial-gradient(circle_at_50%_38%,rgba(139,92,246,0.38),rgba(13,11,36,0.98)_75%)]',
          badge: 'from-[#8B5CF6] to-[#6366F1] shadow-[0_0_22px_rgba(139,92,246,0.5)]',
          label: 'text-[#C4B5FD]',
        },
        blue: {
          bg: 'bg-[radial-gradient(circle_at_50%_38%,rgba(59,130,246,0.38),rgba(9,15,38,0.98)_75%)]',
          badge: 'from-[#3B82F6] to-[#1D4ED8] shadow-[0_0_22px_rgba(59,130,246,0.5)]',
          label: 'text-blue-300',
        },
        emerald: {
          bg: 'bg-[radial-gradient(circle_at_50%_38%,rgba(16,185,129,0.34),rgba(7,22,20,0.98)_75%)]',
          badge: 'from-[#10B981] to-[#059669] shadow-[0_0_22px_rgba(16,185,129,0.48)]',
          label: 'text-emerald-300',
        },
        amber: {
          bg: 'bg-[radial-gradient(circle_at_50%_38%,rgba(245,158,11,0.32),rgba(24,16,10,0.98)_75%)]',
          badge: 'from-[#F59E0B] to-[#D97706] shadow-[0_0_22px_rgba(245,158,11,0.48)]',
          label: 'text-amber-300',
        },
        rose: {
          bg: 'bg-[radial-gradient(circle_at_50%_38%,rgba(244,63,94,0.34),rgba(24,9,18,0.98)_75%)]',
          badge: 'from-[#F43F5E] to-[#BE123C] shadow-[0_0_22px_rgba(244,63,94,0.48)]',
          label: 'text-rose-300',
        },
        cyan: {
          bg: 'bg-[radial-gradient(circle_at_50%_38%,rgba(6,182,218,0.35),rgba(8,20,34,0.98)_75%)]',
          badge: 'from-[#06B6DA] to-[#0284C7] shadow-[0_0_22px_rgba(6,182,218,0.48)]',
          label: 'text-cyan-300',
        },
      };
      const palette = accentMap[customAccent] ?? accentMap.purple;
      const titleText = customTitle?.trim() || `${dynamicBrand} IPTV`;
      return (
        <div
          className={`relative w-full h-full overflow-hidden flex flex-col items-center justify-center px-4 text-center select-none ${palette.bg}`}
        >
          <div
            className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${palette.badge} flex items-center justify-center`}
          >
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <span
            className={`mt-2.5 font-display font-bold text-white line-clamp-1 ${
              isDetail ? 'text-2xl' : 'text-sm'
            }`}
          >
            {titleText}
          </span>
          <span className={`text-[11px] font-semibold ${palette.label}`}>
            {t('12-Month Subscription')}
          </span>
        </div>
      );
    }
  }
}

export function BinanceUsdtEmblem({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3 shrink-0">
      {/* Binance geometric diamond */}
      <div
        aria-hidden="true"
        className={`relative flex items-center justify-center rounded-xl bg-[#F59E0B]/15 border border-[#F59E0B]/35 ${
          compact ? 'w-9 h-9' : 'w-11 h-11'
        }`}
      >
        <div className="w-4 h-4 bg-[#F59E0B] rotate-45 rounded-[2px] shadow-[0_0_14px_rgba(245,158,11,0.6)] flex items-center justify-center">
          <div className="w-1.5 h-1.5 bg-[#0D0B24]" />
        </div>
      </div>

      {/* USD ($) coin */}
      <div
        aria-hidden="true"
        className={`relative flex items-center justify-center rounded-full bg-gradient-to-br from-[#10B981] to-[#059669] shadow-[0_0_20px_rgba(16,185,129,0.55)] border border-emerald-300/40 font-display font-extrabold text-white ${
          compact ? 'w-9 h-9 text-base' : 'w-11 h-11 text-lg'
        }`}
      >
        $
      </div>
    </div>
  );
}

const QR_SIZE = 19;

function isQrCellFilled(row: number, col: number, seed: number): boolean {
  const inTopLeft = row < 7 && col < 7;
  const inTopRight = row < 7 && col >= QR_SIZE - 7;
  const inBottomLeft = row >= QR_SIZE - 7 && col < 7;

  const checkFinder = (r: number, c: number) => {
    if (r === 0 || r === 6 || c === 0 || c === 6) return true;
    if (r >= 2 && r <= 4 && c >= 2 && c <= 4) return true;
    return false;
  };

  if (inTopLeft) return checkFinder(row, col);
  if (inTopRight) return checkFinder(row, col - (QR_SIZE - 7));
  if (inBottomLeft) return checkFinder(row - (QR_SIZE - 7), col);

  // Center emblem clearance
  if (row >= 7 && row <= 11 && col >= 7 && col <= 11) return false;

  // Deterministic pseudo-random pattern
  const hash = (row * 31 + col * 17 + seed * 13 + row * col * 7) % 11;
  return hash < 5;
}

const buildQrSvgPath = (seed: number): string => {
  const parts: string[] = [];
  for (let row = 0; row < QR_SIZE; row += 1) {
    for (let col = 0; col < QR_SIZE; col += 1) {
      if (isQrCellFilled(row, col, seed)) {
        parts.push(`M${col},${row}h1v1h-1z`);
      }
    }
  }
  return parts.join('');
};

const BINANCE_QR_PATH = buildQrSvgPath(7);
const TRC20_QR_PATH = buildQrSvgPath(19);

export function BinanceQrCode({
  variant = 'binance',
  size = 'md',
  customQrUrl,
}: {
  variant?: 'binance' | 'trc20';
  size?: 'sm' | 'md';
  customQrUrl?: string;
}) {
  const { paymentConfig } = useStore();
  const dynamicBrand = (paymentConfig.siteName || 'Maxxstram').trim() || 'Maxxstram';
  const qrPath = variant === 'binance' ? BINANCE_QR_PATH : TRC20_QR_PATH;
  const hasCustomQr = Boolean(customQrUrl && customQrUrl.trim().length > 0);
  const cleanCustomQr = (customQrUrl ?? '').trim();
  const isLocalCustomQr =
    cleanCustomQr.startsWith('/') && !cleanCustomQr.startsWith('//');

  const boxSize = hasCustomQr
    ? size === 'sm'
      ? 'w-28 p-1.5'
      : 'w-56 sm:w-64 p-1.5'
    : size === 'sm'
      ? 'w-28 h-28 p-2'
      : 'w-44 h-44 p-3';

  const borderAccent =
    variant === 'binance'
      ? 'border-[#F59E0B]/60 shadow-[0_0_32px_rgba(245,158,11,0.28)]'
      : 'border-[#10B981]/60 shadow-[0_0_32px_rgba(16,185,129,0.28)]';

  return (
    <div
      aria-label={
        variant === 'binance'
          ? `QR Code Binance Pay ${dynamicBrand}`
          : `QR Code BEP20 (BSC) ($) ${dynamicBrand}`
      }
      className={`relative ${boxSize} rounded-2xl ${
        hasCustomQr ? 'bg-[#0B0E11]' : 'bg-white'
      } border-2 ${borderAccent} flex items-center justify-center shrink-0 select-none overflow-hidden`}
    >
      {hasCustomQr ? (
        isLocalCustomQr ? (
          <Image
            src={cleanCustomQr}
            alt={
              variant === 'binance'
                ? 'QR Code Binance Pay'
                : 'QR Code Dépôt BEP20 (BSC)'
            }
            width={817}
            height={1280}
            quality={88}
            sizes={size === 'sm' ? '120px' : '260px'}
            referrerPolicy="no-referrer"
            className={`w-full h-auto ${
              size === 'sm' ? 'max-h-40' : 'max-h-[420px]'
            } object-contain rounded-xl`}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cleanCustomQr}
            alt={
              variant === 'binance'
                ? 'QR Code Binance Pay'
                : 'QR Code Dépôt BEP20 (BSC)'
            }
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className={`w-full h-auto ${
              size === 'sm' ? 'max-h-40' : 'max-h-[420px]'
            } object-contain rounded-xl`}
          />
        )
      ) : (
        <>
          <svg
            viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`}
            shapeRendering="crispEdges"
            aria-hidden="true"
            className="w-full h-full text-[#070617]"
          >
            <path d={qrPath} fill="currentColor" />
          </svg>

          {/* Centered Badge */}
          <div
            aria-hidden="true"
            className={`absolute flex items-center justify-center rounded-lg bg-white shadow-md ${
              size === 'sm' ? 'w-7 h-7' : 'w-10 h-10'
            }`}
          >
            {variant === 'binance' ? (
              <div
                className={`${
                  size === 'sm' ? 'w-4 h-4' : 'w-6 h-6'
                } bg-[#F59E0B] rotate-45 rounded-[2px] flex items-center justify-center`}
              >
                <div className="w-2 h-2 bg-[#070617]" />
              </div>
            ) : (
              <div
                className={`${
                  size === 'sm' ? 'w-5 h-5 text-[11px]' : 'w-7 h-7 text-sm'
                } rounded-full bg-[#10B981] text-white font-display font-extrabold flex items-center justify-center`}
              >
                $
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

