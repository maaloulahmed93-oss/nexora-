import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PRODUCTS } from '@/lib/data';
import { getProductBySlugFromDb } from '@/lib/server/products-db';
import { ProductDetailClient } from '@/components/product-detail-client';

export const dynamic = 'force-dynamic';
import {
  buildBreadcrumbJsonLd,
  buildProductFaqJsonLd,
  buildProductHowToJsonLd,
  buildProductJsonLd,
  buildWebPageJsonLd,
  SEO_DEFAULTS,
} from '@/lib/seo';
import { translateProductStatic } from '@/lib/translations';

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const rawProduct =
    (await getProductBySlugFromDb(slug).catch(() => null)) ??
    PRODUCTS.find((p) => p.slug === slug);

  if (!rawProduct) {
    return {
      title: '12-Month IPTV Subscription',
      description: SEO_DEFAULTS.defaultDescription,
      robots: {
        index: false,
        follow: false,
      },
      alternates: {
        canonical: `/produit/${slug}`,
      },
    };
  }

  const product = translateProductStatic(rawProduct, 'en');
  const title = `${product.name} — 12 Months (${product.startingPriceUsdt}$)`;
  const description = `${product.name}: ${product.shortTagline}. ${product.startingPriceUsdt} $ for 12 months with setup guide, 12-month warranty & Binance Pay.`;
  const canonicalPath = `/produit/${product.slug}`;

  return {
    title,
    description,
    keywords: [
      product.name,
      `${product.name} 12 months`,
      `${product.name} setup guide`,
      `${product.name} ${product.startingPriceUsdt}$`,
      `${product.name} Binance Pay`,
      product.categoryLabel,
      ...SEO_DEFAULTS.keywords,
    ],
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: 'website',
      url: canonicalPath,
      title: `${product.name} — ${product.startingPriceUsdt} $ / 12 Months`,
      description,
      siteName: SEO_DEFAULTS.siteName,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${product.name} — ${product.startingPriceUsdt} $ / 12 Months`,
      description,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product =
    (await getProductBySlugFromDb(slug).catch(() => null)) ??
    PRODUCTS.find((p) => p.slug === slug);
  if (!product) {
    notFound();
  }
  const enProduct = translateProductStatic(product, 'en');

  const webPageJsonLd = enProduct
    ? buildWebPageJsonLd({
        path: `/produit/${slug}`,
        title: `${enProduct.name} — 12 Months (${enProduct.startingPriceUsdt}$)`,
        description: enProduct.description,
        pageType: 'ItemPage',
        speakableSelectors: ['h1', '#setup-guide'],
      })
    : null;
  const productJsonLd = product ? buildProductJsonLd(product) : null;
  const howToJsonLd = product ? buildProductHowToJsonLd(product) : null;
  const faqJsonLd = product ? buildProductFaqJsonLd(product) : null;
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Subscriptions Shop', path: '/boutique' },
    {
      name: product ? product.name : 'Subscription',
      path: `/produit/${slug}`,
    },
  ]);

  return (
    <>
      {webPageJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }}
        />
      )}
      {productJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
        />
      )}
      {howToJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }}
        />
      )}
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ProductDetailClient slug={slug} />
    </>
  );
}
