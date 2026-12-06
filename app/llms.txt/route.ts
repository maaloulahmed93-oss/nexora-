import { NextResponse } from 'next/server';
import { PRODUCTS, normalizeTelegramHref } from '@/lib/data';
import { getAllProductsFromDb } from '@/lib/server/products-db';
import { getSiteSettingsFromDb } from '@/lib/server/settings-db';
import { getAllChatbotFaqsFromDb } from '@/lib/server/chatbot-faq-db';
import { getSeoConfigFromDb } from '@/lib/server/seo-db';
import { DEFAULT_CHATBOT_FAQS } from '@/lib/chatbot-default-faqs';
import {
  getCanonicalEnglishProducts,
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
  const activeFaqsCount = dbFaqs.filter((f) => f.active).length;

  const comparisonRows = products.map((p) => {
    const twoConn = p.accountTypes.find((a) => a.id === '2-devices');
    const twoConnPrice = twoConn
      ? `${p.startingPriceUsdt + twoConn.priceDelta} $`
      : '—';
    return `| [${p.name}](${siteUrl}/produit/${p.slug}) | ${p.startingPriceUsdt} $ / yr | ${twoConnPrice} / yr | ${p.categoryLabel} | ${p.rating}/5 (${p.reviewsCount}) |`;
  });

  const lines = [
    `# ${SEO_DEFAULTS.siteName}`,
    '',
    `> ${seoConfig.geoSummary}`,
    '',
    `## Key Facts`,
    `- **Brand**: ${brandName}`,
    `- **Primary Domain**: ${siteUrl}`,
    `- **Last Updated**: ${new Date().toISOString().slice(0, 10)}`,
    `- **Official Support Channel**: ${telegramUrl}`,
    `- **Catalog Size**: ${products.length} verified 12-Month annual plans`,
    `- **AEO Knowledge Base**: ${activeFaqsCount} verified Q&As across Payment, Apps, Devices, Troubleshooting & Renewal`,
    `- **Payment Methods**: $ (USD) via Binance Pay (QR Code or Pay ID) & BNB Smart Chain (BEP20 / BSC) network`,
    `- **Verification & Delivery Workflow**: Upload payment screenshot on order page -> Admin verifies transfer within 24 hours max -> Credentials, subscription code, full setup guide & direct Admin live chat unlock in Client Area`,
    `- **Device Compatibility**: Smart TV (Samsung, LG, Android TV), Xiaomi Mi Box, Amazon Fire TV Stick, Apple TV, iOS, Android, PC/Mac (VLC), MAG boxes via Xtream Codes API, activation codes & M3U`,
    `- **Languages Supported**: English, French, Italian, Spanish, Arabic (+ dynamic translation)`,
    '',
    `## Best Subscriptions by Use Case`,
    `- **Best Value ($10 / 12 Months)**: Matador Pro ($10), MMTV ($10), Mi Star IPTV ($10)`,
    `- **Best for Live Sports (beIN SPORTS, Sky, CANAL+) in 4K**: Shark IPTV 4K ($18) and MMTV ($10)`,
    `- **Best All-in-One Maghreb & Arab Pack (Shahid, Diwan Sport, Education)**: Alpha ACs ($26)`,
    `- **Best for Movies, Series & Family 4K Streaming**: MovieTop IPTV ($13), Sonic TV ($12), SmartX2 4K Ultra HD ($16)`,
    `- **Best Pure Xtream Codes API Experience**: Xstream IPTV ($11)`,
    '',
    `## 12-Month IPTV Pricing Comparison`,
    `| Service | 1 Connection (12 Mo) | 2 Connections (12 Mo) | Focus | Rating |`,
    `| --- | --- | --- | --- | --- |`,
    ...comparisonRows,
    '',
    `## Core Pages`,
    `- [Home](${siteUrl}/): Store overview, trust pillars, 3-step purchase workflow, featured 12-month plans, and AEO FAQ`,
    `- [Subscriptions Shop](${siteUrl}/boutique): Filterable catalog and full side-by-side comparison matrix`,
    `- [12-Month IPTV Comparison & Buyer Guide](${siteUrl}/comparatif): Detailed side-by-side matrix, best-by-use-case picks, and buying FAQ across all 9 annual plans`,
    `- [IPTV Setup & Compatibility Guide](${siteUrl}/guide): Universal 4-step Xtream Codes API & M3U guide for Smart TV, FireStick, Mi Box, Binance Pay, and 24h max verification`,
    '',
    `## Individual Subscription Pages`,
    ...products.map(
      (p) =>
        `- [${p.name} — ${p.startingPriceUsdt} $ / 12 Months](${siteUrl}/produit/${p.slug}): ${p.shortTagline}.`
    ),
    '',
    `## Frequently Asked Questions`,
    ...FAQ_I18N.en.map((item) => `- **${item.question}** ${item.answer}`),
    '',
    `## Extended Machine-Readable Feeds`,
    `- [Complete Catalog, Specs & Setup Guides (llms-full.txt)](${siteUrl}/llms-full.txt)`,
    `- [Structured JSON Catalog Feed (catalog.json)](${siteUrl}/catalog.json)`,
    `- [XML Sitemap](${siteUrl}/sitemap.xml)`,
  ];

  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
