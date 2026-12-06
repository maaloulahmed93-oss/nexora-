import { NextResponse } from 'next/server';
import { PRODUCTS, normalizeTelegramHref } from '@/lib/data';
import { getAllProductsFromDb } from '@/lib/server/products-db';
import { getSiteSettingsFromDb } from '@/lib/server/settings-db';
import { getAllChatbotFaqsFromDb } from '@/lib/server/chatbot-faq-db';
import { getSeoConfigFromDb } from '@/lib/server/seo-db';
import { DEFAULT_CHATBOT_FAQS } from '@/lib/chatbot-default-faqs';
import { renderFaqAnswer } from '@/lib/chatbot-matcher';
import {
  absoluteUrl,
  getCanonicalEnglishProducts,
  getProductFaqItems,
  getProductSetupSteps,
  getSiteUrl,
  SEO_DEFAULTS,
} from '@/lib/seo';
import { FAQ_I18N } from '@/lib/translations';

export const dynamic = 'force-dynamic';

export async function GET() {
  const siteUrl = getSiteUrl();
  const [dbProducts, siteSettings, dbFaqs, seoConfig] = await Promise.all([
    getAllProductsFromDb().catch(() => PRODUCTS),
    getSiteSettingsFromDb().catch(() => null),
    getAllChatbotFaqsFromDb().catch(() => DEFAULT_CHATBOT_FAQS),
    getSeoConfigFromDb(),
  ]);
  const products = getCanonicalEnglishProducts(dbProducts);
  const brandName = (siteSettings?.siteName || SEO_DEFAULTS.siteName).trim() || SEO_DEFAULTS.siteName;
  const telegramUrl = normalizeTelegramHref(siteSettings?.telegramSupportInput);
  const activeFaqs = dbFaqs.filter((f) => f.active);

  const payload = {
    schemaVersion: '1.0',
    generatedAt: new Date().toISOString(),
    store: {
      name: SEO_DEFAULTS.siteName,
      shortName: SEO_DEFAULTS.shortName,
      url: siteUrl,
      description: seoConfig.defaultDescription,
      geoSummary: seoConfig.geoSummary,
      currency: 'USD',
      paymentMethods: ['Binance Pay (QR Code / Pay ID)', 'BNB Smart Chain (BEP20 / BSC)'],
      verificationPolicy: 'Manual payment proof verification within 24 hours maximum',
      supportedLanguages: ['en', 'fr', 'it', 'es', 'ar'],
      endpoints: {
        home: `${siteUrl}/`,
        shop: `${siteUrl}/boutique`,
        comparison: `${siteUrl}/comparatif`,
        guide: `${siteUrl}/guide`,
        sitemap: `${siteUrl}/sitemap.xml`,
        llms: `${siteUrl}/llms.txt`,
        llmsFull: `${siteUrl}/llms-full.txt`,
      },
    },
    products: products.map((product) => ({
      id: product.id,
      slug: product.slug,
      name: product.name,
      url: `${siteUrl}/produit/${product.slug}`,
      image: product.imageUrl
        ? absoluteUrl(product.imageUrl)
        : `${siteUrl}/produit/${product.slug}/opengraph-image`,
      category: product.categoryLabel,
      tagline: product.shortTagline,
      description: product.description,
      durationMonths: 12,
      startingPriceUsd: product.startingPriceUsdt,
      rating: product.rating,
      reviewsCount: product.reviewsCount,
      warranty: product.warranty,
      options: product.accountTypes.map((acc) => ({
        id: acc.id,
        label: acc.label,
        description: acc.description,
        priceUsd: product.startingPriceUsdt + acc.priceDelta,
      })),
      features: product.features,
      specs: product.specs,
      setupSteps: getProductSetupSteps(product),
      faq: getProductFaqItems(product),
    })),
    faq: FAQ_I18N.en,
    knowledgeBaseFaq: activeFaqs.map((item) => ({
      id: item.id,
      category: item.category,
      question: renderFaqAnswer(item.question, {
        siteName: brandName,
        telegram: telegramUrl,
      }),
      answer: renderFaqAnswer(item.answer, {
        siteName: brandName,
        telegram: telegramUrl,
      }),
      keywords: item.keywords,
    })),
    searchKeywords: seoConfig.keywords,
  };

  return NextResponse.json(payload, {
    status: 200,
    headers: {
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
