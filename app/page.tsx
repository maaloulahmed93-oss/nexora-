import React from 'react';
import type { Metadata } from 'next';
import { HeroSection } from '@/components/hero-section';
import {
  TrustHighlightsSection,
  PopularProductsSection,
  BenefitsAndAdvantagesBar,
  PurchaseProcessSection,
  FaqAndContactSection,
} from '@/components/home-sections';
import {
  buildCatalogItemListJsonLd,
  buildFaqJsonLd,
  buildHowToOrderJsonLd,
  buildWebPageJsonLd,
  SEO_DEFAULTS,
} from '@/lib/seo';

export const metadata: Metadata = {
  title: SEO_DEFAULTS.defaultTitle,
  description: SEO_DEFAULTS.defaultDescription,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: SEO_DEFAULTS.defaultTitle,
    description: SEO_DEFAULTS.defaultDescription,
    url: '/',
    type: 'website',
  },
};

export default function HomePage() {
  const webPageJsonLd = buildWebPageJsonLd({
    path: '/',
    title: SEO_DEFAULTS.defaultTitle,
    description: SEO_DEFAULTS.defaultDescription,
    pageType: 'WebPage',
    speakableSelectors: ['h1', '#faq'],
  });
  const catalogJsonLd = buildCatalogItemListJsonLd();
  const faqJsonLd = buildFaqJsonLd();
  const howToJsonLd = buildHowToOrderJsonLd();

  return (
    <main className="flex-1 bg-[#070617]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }}
      />
      <HeroSection />
      <TrustHighlightsSection />
      <PopularProductsSection />
      <BenefitsAndAdvantagesBar />
      <PurchaseProcessSection />
      <FaqAndContactSection />
    </main>
  );
}
