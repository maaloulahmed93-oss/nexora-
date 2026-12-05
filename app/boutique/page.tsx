import React from 'react';
import type { Metadata } from 'next';
import { BoutiqueClient } from '@/components/boutique-client';
import {
  buildBreadcrumbJsonLd,
  buildCatalogItemListJsonLd,
  buildWebPageJsonLd,
} from '@/lib/seo';

const BOUTIQUE_TITLE = '12-Month IPTV Shop — 9 Plans from $10';
const BOUTIQUE_DESC =
  'Compare 9 annual 12-month IPTV plans (MovieTop, Shark 4K, Alpha ACs, Sonic TV, SmartX2 4K, Matador Pro, Xstream, MMTV, Mi Star) from $10 via Binance Pay.';

export const metadata: Metadata = {
  title: BOUTIQUE_TITLE,
  description: BOUTIQUE_DESC,
  alternates: {
    canonical: '/boutique',
  },
  openGraph: {
    title: `${BOUTIQUE_TITLE} | Maxxstram`,
    description: BOUTIQUE_DESC,
    url: '/boutique',
    type: 'website',
  },
};

export default function BoutiquePage() {
  const webPageJsonLd = buildWebPageJsonLd({
    path: '/boutique',
    title: BOUTIQUE_TITLE,
    description: BOUTIQUE_DESC,
    pageType: 'CollectionPage',
    speakableSelectors: ['h1', '#boutique-compare-heading'],
  });
  const itemListJsonLd = buildCatalogItemListJsonLd();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Subscriptions Shop', path: '/boutique' },
  ]);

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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <BoutiqueClient />
    </>
  );
}
