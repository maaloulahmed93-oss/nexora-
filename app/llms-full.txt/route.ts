import { NextResponse } from 'next/server';
import { PRODUCTS, normalizeTelegramHref } from '@/lib/data';
import { getAllProductsFromDb } from '@/lib/server/products-db';
import { getSiteSettingsFromDb } from '@/lib/server/settings-db';
import { getAllChatbotFaqsFromDb } from '@/lib/server/chatbot-faq-db';
import { getSeoConfigFromDb } from '@/lib/server/seo-db';
import { DEFAULT_CHATBOT_FAQS } from '@/lib/chatbot-default-faqs';
import { renderFaqAnswer } from '@/lib/chatbot-matcher';
import {
  getCanonicalEnglishProducts,
  getProductFaqItems,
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
  const brandName = (siteSettings?.siteName || SEO_DEFAULTS.shortName).trim() || SEO_DEFAULTS.shortName;
  const telegramUrl = normalizeTelegramHref(siteSettings?.telegramSupportInput);
  const activeFaqs = dbFaqs.filter((f) => f.active);

  const sections: string[] = [
    `# ${SEO_DEFAULTS.siteName} — Complete Catalog & AI Search Reference`,
    '',
    `Canonical URL: ${siteUrl}`,
    `Comparison Guide: ${siteUrl}/comparatif`,
    `Setup & Compatibility Guide: ${siteUrl}/guide`,
    `Structured JSON Feed: ${siteUrl}/catalog.json`,
    `Supported Languages: English, French, Italian, Spanish, Arabic`,
    `Summary: ${seoConfig.defaultDescription}`,
    `GEO Overview: ${seoConfig.geoSummary}`,
    `Target Keywords: ${seoConfig.keywords.join(', ')}`,
    '',
    '## Purchase, Payment & Verification Workflow',
    '1. Select any 12-month subscription (1 connection or 2 simultaneous connections) and proceed to Checkout.',
    '2. Transfer the exact amount in $ (USD) via Binance Pay (QR Code or Pay ID) or BNB Smart Chain (BEP20 / BSC).',
    '3. Upload your payment screenshot (and optional TXID) on the order page.',
    '4. Admin verifies payment within 24 hours maximum (never exceeding 24h).',
    '5. Login credentials, subscription code, full setup guide, and live Admin chat unlock automatically in the Client Area.',
    '',
    '---',
    '',
    '## Detailed Product Specifications & Pricing (12-Month Plans)',
    '',
  ];

  for (const product of products) {
    sections.push(`### ${product.name}`);
    sections.push(`- **URL**: ${siteUrl}/produit/${product.slug}`);
    sections.push(`- **Category**: ${product.categoryLabel}`);
    sections.push(`- **Summary**: ${product.shortTagline}`);
    sections.push(`- **Starting Price**: ${product.startingPriceUsdt} $ (12 Months)`);
    sections.push(`- **Rating**: ${product.rating}/5 across ${product.reviewsCount} verified reviews`);
    sections.push(`- **Delivery Speed**: ${product.deliverySpeed}`);
    sections.push(`- **Warranty**: ${product.warranty}`);
    sections.push(`- **Description**: ${product.description}`);
    sections.push(`- **Access Options**:`);
    for (const acc of product.accountTypes) {
      const price = product.startingPriceUsdt + acc.priceDelta;
      sections.push(`  - ${acc.label}: ${price} $ (${acc.description})`);
    }
    sections.push(`- **Key Features**:`);
    for (const feat of product.features) {
      sections.push(`  - ${feat}`);
    }
    if (product.specs.length > 0) {
      sections.push(`- **Technical Specs**:`);
      for (const spec of product.specs) {
        sections.push(`  - ${spec.label}: ${spec.value}`);
      }
    }
    if (product.activationGuide) {
      sections.push(`- **Setup Guide**:\n${product.activationGuide}`);
    }
    sections.push(`- **Product Q&A**:`);
    for (const qa of getProductFaqItems(product)) {
      sections.push(`  - **${qa.question}** ${qa.answer}`);
    }
    sections.push('');
  }

  sections.push('---');
  sections.push('');
  sections.push('## Store Frequently Asked Questions (FAQ)');
  sections.push('');
  for (const faq of FAQ_I18N.en) {
    sections.push(`### ${faq.question}`);
    sections.push(faq.answer);
    sections.push('');
  }

  sections.push('---');
  sections.push('');
  sections.push(
    `## Extended Customer Q&A & Search Keywords (${activeFaqs.length} Verified Topics)`
  );
  sections.push('');
  for (const faq of activeFaqs) {
    const q = renderFaqAnswer(faq.question, {
      siteName: brandName,
      telegram: telegramUrl,
    });
    const a = renderFaqAnswer(faq.answer, {
      siteName: brandName,
      telegram: telegramUrl,
    });
    sections.push(`### [${faq.category}] ${q}`);
    sections.push(a);
    if (faq.keywords.length > 0) {
      sections.push(`- **Search Keywords**: ${faq.keywords.join(', ')}`);
    }
    sections.push('');
  }

  return new NextResponse(sections.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
