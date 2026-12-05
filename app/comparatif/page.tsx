import React from 'react';
import type { Metadata } from 'next';
import { ComparatifClient } from '@/components/comparatif-client';
import {
  buildBreadcrumbJsonLd,
  buildCatalogItemListJsonLd,
  buildWebPageJsonLd,
  getSiteUrl,
} from '@/lib/seo';

const COMPARATIF_TITLE = 'Compare 12-Month IPTV Plans (2026)';
const COMPARATIF_DESC =
  'Compare all 9 annual 12-month IPTV subscriptions from $10 to $26: 1 vs 2 screens, 4K sports vs VOD, Xtream Codes & Binance Pay.';

export const metadata: Metadata = {
  title: COMPARATIF_TITLE,
  description: COMPARATIF_DESC,
  alternates: {
    canonical: '/comparatif',
  },
  openGraph: {
    title: `${COMPARATIF_TITLE} | Maxxstram`,
    description: COMPARATIF_DESC,
    url: '/comparatif',
    type: 'website',
  },
};

export default function ComparatifPage() {
  const siteUrl = getSiteUrl();
  const webPageJsonLd = buildWebPageJsonLd({
    path: '/comparatif',
    title: COMPARATIF_TITLE,
    description: COMPARATIF_DESC,
    pageType: 'CollectionPage',
    speakableSelectors: ['h1', '#compare-matrix', '#faq'],
  });
  const itemListJsonLd = buildCatalogItemListJsonLd();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/boutique' },
    { name: 'Compare 12-Month IPTV Plans', path: '/comparatif' },
  ]);
  const compareFaqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${siteUrl}/comparatif#faq`,
    isPartOf: { '@id': `${siteUrl}/comparatif#webpage` },
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Which $10 IPTV subscription should I choose first?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Matador Pro ($10), MMTV ($10), and Mi Star IPTV ($10) all offer full 12-month coverage. Choose MMTV for Arab/EU sports, Matador Pro for all-around Anti-Freeze channels, and Mi Star IPTV if you stream primarily on a Xiaomi Mi Box or Android TV.',
        },
      },
      {
        '@type': 'Question',
        name: 'What is the difference between Shark IPTV 4K ($18) and MovieTop IPTV ($13)?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Shark IPTV 4K ($18) is engineered for high-bitrate 60fps live sports (beIN SPORTS, Sky, CANAL+) with dedicated anti-buffering routing, while MovieTop IPTV ($13) focuses on massive 4K HDR movies, TV series VOD libraries, and multi-language subtitles.',
        },
      },
      {
        '@type': 'Question',
        name: 'Why does Alpha ACs ($26) cost more than standard IPTV plans?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Alpha ACs ($26 / 12 months) bundles live TV channels, Shahid VIP access, Diwan Sport, and exclusive Tunisian educational resources in one unified subscription—making it ideal for Maghreb families.',
        },
      },
      {
        '@type': 'Question',
        name: 'Do all 9 plans support 2 simultaneous devices?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Every subscription starts with a 1-connection 12-month plan ($10 to $26) and includes an optional 2-simultaneous-connections upgrade directly on its product page before checkout.',
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(compareFaqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ComparatifClient />
    </>
  );
}
