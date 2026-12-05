import React from 'react';
import type { Metadata } from 'next';
import { GuideClient } from '@/components/guide-client';
import {
  buildBreadcrumbJsonLd,
  buildGuideHowToJsonLd,
  buildGuideTechArticleJsonLd,
  buildWebPageJsonLd,
  getSiteUrl,
} from '@/lib/seo';

const GUIDE_TITLE = 'IPTV Setup Guide — Smart TV & FireStick';
const GUIDE_DESC =
  'Step-by-step Xtream Codes API & M3U setup guide for Samsung/LG Smart TV, FireStick, Mi Box, Binance Pay checkout & 24h verification.';

export const metadata: Metadata = {
  title: GUIDE_TITLE,
  description: GUIDE_DESC,
  alternates: {
    canonical: '/guide',
  },
  openGraph: {
    title: `${GUIDE_TITLE} | Maxxstram`,
    description: GUIDE_DESC,
    url: '/guide',
    type: 'article',
  },
};

export default function GuidePage() {
  const siteUrl = getSiteUrl();
  const webPageJsonLd = buildWebPageJsonLd({
    path: '/guide',
    title: GUIDE_TITLE,
    description: GUIDE_DESC,
    pageType: 'WebPage',
    speakableSelectors: ['h1', '#xtream-steps', '#setup-guide', '#faq'],
  });
  const techArticleJsonLd = buildGuideTechArticleJsonLd();
  const howToJsonLd = buildGuideHowToJsonLd();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/boutique' },
    { name: 'IPTV Setup Guide', path: '/guide' },
  ]);
  const guideFaqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${siteUrl}/guide#faq`,
    isPartOf: { '@id': `${siteUrl}/guide#webpage` },
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How long does payment verification take after uploading my screenshot?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Once you transfer the exact $ amount via Binance Pay or BEP20 (BSC) and upload your screenshot, admin verification takes up to 24 hours maximum. Your login credentials, code, and setup guide then unlock inside your Client Area.',
        },
      },
      {
        '@type': 'Question',
        name: 'What is the easiest way to log in: Xtream Codes API or M3U link?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Xtream Codes API is recommended on IPTV Smarters Pro, TiviMate, and XCIPTV because it separates Server URL, Username, and Password for faster loading, automatic EPG program guides, and Catch-Up.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I renew my existing 12-month IPTV subscription from the Client Area?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Inside your Client Area under My Subscriptions, you can trigger a direct renewal order before expiry and chat directly with the store administrator.',
        },
      },
      {
        '@type': 'Question',
        name: 'Which internet speed is recommended for 4K Ultra HD channels?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'At least 10 Mbps for Full HD channels and 25 Mbps or higher (ideally via Ethernet cable or 5 GHz Wi-Fi) for buffer-free 4K Ultra HD and 60fps live sports.',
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(techArticleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(guideFaqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <GuideClient />
    </>
  );
}
