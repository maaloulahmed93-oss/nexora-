import { PRODUCTS, Product } from '@/lib/data';
import { FAQ_I18N, translateProductStatic } from '@/lib/translations';

export const DEFAULT_SITE_URL = 'https://www.maxxstram.com';

export function getSiteUrl(): string {
  // Always prioritize NEXT_PUBLIC_SITE_URL in production
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    const value = process.env.NEXT_PUBLIC_SITE_URL.trim();
    if (value && value !== 'MY_APP_URL') {
      try {
        const normalized = /^https?:\/\//i.test(value)
          ? value
          : `https://${value}`;
        const parsed = new URL(normalized);
        return parsed.origin.replace(/\/+$/, '');
      } catch {
        // Invalid URL, fall through to default
      }
    }
  }

  // Fallback to other environment variables
  const candidates = [
    process.env.SITE_URL,
    process.env.APP_URL,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  ];

  for (const raw of candidates) {
    const value = (raw ?? '').trim();
    if (!value || value === 'MY_APP_URL') continue;
    try {
      const normalized = /^https?:\/\//i.test(value)
        ? value
        : `https://${value}`;
      const parsed = new URL(normalized);
      return parsed.origin.replace(/\/+$/, '');
    } catch {
      continue;
    }
  }

  return DEFAULT_SITE_URL;
}

export function absoluteUrl(path = '/'): string {
  const base = getSiteUrl();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return cleanPath === '/' ? base : `${base}${cleanPath}`;
}

export function getCanonicalEnglishProducts(list: Product[] = PRODUCTS): Product[] {
  return list.map((p) => translateProductStatic(p, 'en'));
}

export function getProductSetupSteps(product: Product): string[] {
  const enProduct = translateProductStatic(product, 'en');
  if (!enProduct.activationGuide) return [];
  return enProduct.activationGuide
    .split('\n')
    .map((line) => line.replace(/^\s*\d+[.)]\s*/, '').trim())
    .filter(Boolean);
}

export function getProductFaqItems(
  product: Product
): { question: string; answer: string }[] {
  const enProduct = translateProductStatic(product, 'en');
  return [
    {
      question: `How much does ${enProduct.name} cost for 12 months?`,
      answer: `${enProduct.name} starts at ${enProduct.startingPriceUsdt} $ for a full 12-month annual subscription (1 connection), with an optional 2-simultaneous-connections plan and direct renewal from your Client Area.`,
    },
    {
      question: `Which apps and devices work with ${enProduct.name}?`,
      answer: `${enProduct.name} works on Samsung & LG Smart TVs, Android TV, Xiaomi Mi Box, Amazon Fire TV Stick, Apple TV, Android/iOS phones, PC/Mac (VLC), and MAG boxes via Xtream Codes API, activation codes, or M3U links (IPTV Smarters Pro, TiviMate, XCIPTV, IBO Player).`,
    },
    {
      question: `How fast is verification and delivery for ${enProduct.name}?`,
      answer: `After paying in $ via Binance Pay or BEP20 (BSC) and uploading your payment proof, admin verification takes up to 24 hours maximum. Your credentials, code, and setup guide then unlock inside your Client Area.`,
    },
    {
      question: `Does ${enProduct.name} include a 12-month warranty and support?`,
      answer: `Yes. Every ${enProduct.name} 12-month plan includes a full-year warranty, Anti-Freeze servers, and 24/7 support through the built-in Client Area Admin Chat.`,
    },
  ];
}

export const SEO_DEFAULTS = {
  siteName: 'Maxxstram IPTV Store',
  shortName: 'Maxxstram',
  defaultTitle: 'Maxxstram — 12-Month 4K IPTV & Streaming Store',
  titleTemplate: '%s | Maxxstram',
  defaultDescription:
    'Compare 9 annual 12-month IPTV plans (MovieTop, Shark 4K, Alpha ACs, Sonic TV, SmartX2 4K) from $10. Setup guide, 24/7 support & Binance Pay.',
  keywords: [
    'Maxxstram',
    'Maxxstram IPTV',
    'Maxxstram IPTV Store',
    '12-month IPTV subscription',
    'best 12-month IPTV 2026',
    'MovieTop IPTV',
    'Shark IPTV 4K',
    'Alpha ACs IPTV',
    'Alpha ACs Shahid Diwan Sport',
    'Sonic TV IPTV',
    'SmartX2 4K Ultra HD',
    'Matador Pro IPTV',
    'Xstream IPTV',
    'MMTV IPTV',
    'Mi Star IPTV',
    '4K UHD IPTV subscription',
    'buy IPTV in USD',
    'Binance Pay IPTV',
    'BEP20 BSC IPTV payment',
    'Xtream Codes M3U setup guide',
    'abonnement IPTV 12 mois',
    'abonnement IPTV 4K Tunisie',
    'abonnement IPTV France Belgique Suisse Canada',
    'comparatif IPTV 12 mois',
    'IPTV Smarters Pro Xtream Codes',
    'TiviMate XCIPTV IBO Player Smart TV',
    'IPTV Samsung LG Tizen webOS',
    'IPTV Firestick Xiaomi Mi Box Apple TV',
    'beIN Sports Canal+ Diwan Sport IPTV 4K',
    'Shahid VIP Netflix VOD IPTV',
    'payer IPTV Binance Pay USDT BEP20',
    'abbonamento IPTV 12 mesi',
    'suscripción IPTV 12 meses',
    'اشتراك IPTV 12 شهر',
    'أفضل اشتراك IPTV 4K',
    'اشتراكات IPTV بالدولار',
    'اشتراك IPTV تونس المغرب الجزائر',
    'تفعيل IPTV Smarters التلفاز الذكي',
    'ديوان سبورت بين سبورت 4K',
    'الدفع بينانس باي USDT',
  ],
};

const DIGITAL_SHIPPING_DETAILS = {
  '@type': 'OfferShippingDetails',
  shippingRate: {
    '@type': 'MonetaryAmount',
    value: '0',
    currency: 'USD',
  },
  shippingDestination: {
    '@type': 'DefinedRegion',
    addressCountry: ['TN', 'FR', 'IT', 'ES', 'US', 'GB', 'CA', 'DE'],
  },
  deliveryTime: {
    '@type': 'ShippingDeliveryTime',
    handlingTime: {
      '@type': 'QuantitativeValue',
      minValue: 0,
      maxValue: 1,
      unitCode: 'DAY',
    },
    transitTime: {
      '@type': 'QuantitativeValue',
      minValue: 0,
      maxValue: 1,
      unitCode: 'DAY',
    },
  },
};

const DIGITAL_RETURN_POLICY = {
  '@type': 'MerchantReturnPolicy',
  applicableCountry: 'US',
  returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
  merchantReturnDays: 0,
};

export function buildOrganizationJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'OnlineStore'],
    '@id': `${siteUrl}/#organization`,
    name: SEO_DEFAULTS.siteName,
    alternateName: ['Maxxstram', 'Maxxstram IPTV', 'Maxstram', 'Maxxstram Store'],
    url: siteUrl,
    logo: {
      '@type': 'ImageObject',
      url: `${siteUrl}/icon-512x512.png`,
      width: 512,
      height: 512,
    },
    image: `${siteUrl}/opengraph-image`,
    sameAs: ['https://t.me/Maxstram'],
    description: SEO_DEFAULTS.defaultDescription,
    slogan: 'Your Digital Subscriptions in One Place — Entertainment Unlimited!',
    currenciesAccepted: 'USD',
    paymentAccepted: 'USD ($), Binance Pay, BEP20 (BSC)',
    areaServed: 'Worldwide',
    availableLanguage: ['English', 'French', 'Italian', 'Spanish', 'Arabic'],
    knowsAbout: [
      'IPTV 12-Month Subscriptions',
      '4K Ultra HD Streaming',
      'Xtream Codes API & M3U Playlists',
      'Smart TV, Fire TV Stick, Android TV & Mi Box Setup',
      'Binance Pay & BEP20 Digital Checkout',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      availableLanguage: ['English', 'French', 'Italian', 'Spanish', 'Arabic'],
      url: `${siteUrl}/#faq`,
    },
  };
}

export function buildWebSiteJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    name: SEO_DEFAULTS.siteName,
    url: siteUrl,
    publisher: {
      '@id': `${siteUrl}/#organization`,
    },
    inLanguage: ['en', 'fr', 'it', 'es', 'ar'],
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${siteUrl}/boutique?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildWebPageJsonLd({
  path,
  title,
  description,
  pageType = 'WebPage',
  speakableSelectors = ['h1', '#faq', '#setup-guide', '#compare-matrix'],
}: {
  path: string;
  title: string;
  description: string;
  pageType?: 'WebPage' | 'CollectionPage' | 'ItemPage' | 'FAQPage';
  speakableSelectors?: string[];
}) {
  const siteUrl = getSiteUrl();
  const pageUrl = absoluteUrl(path);
  return {
    '@context': 'https://schema.org',
    '@type': pageType,
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: title,
    description,
    inLanguage: 'en',
    datePublished: '2026-01-01T00:00:00Z',
    dateModified: '2026-12-05T00:00:00Z',
    isPartOf: {
      '@id': `${siteUrl}/#website`,
    },
    about: {
      '@id': `${siteUrl}/#organization`,
    },
    publisher: {
      '@id': `${siteUrl}/#organization`,
    },
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: speakableSelectors,
    },
  };
}

export function buildFaqJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${siteUrl}/#faq`,
    isPartOf: {
      '@id': `${siteUrl}/#webpage`,
    },
    mainEntity: FAQ_I18N.en.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function buildHowToOrderJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    '@id': `${siteUrl}/#howto-order`,
    name: 'How to Buy & Activate a 12-Month IPTV Subscription on Maxxstram',
    description:
      'Step-by-step guide to ordering a 12-month IPTV plan in $, uploading Binance Pay or BEP20 proof, and unlocking your credentials and activation guide in the Client Area.',
    totalTime: 'PT24H',
    estimatedCost: {
      '@type': 'MonetaryAmount',
      currency: 'USD',
      value: '10',
    },
    step: [
      {
        '@type': 'HowToStep',
        position: 1,
        name: 'Choose your 12-month subscription plan',
        text: 'Select from 9 annual IPTV subscriptions (MovieTop IPTV, Shark IPTV 4K, Alpha ACs, Sonic TV, SmartX2 4K Ultra HD, Matador Pro, Xstream IPTV, MMTV, or Mi Star IPTV) and choose 1 or 2 simultaneous connections.',
        url: `${siteUrl}/boutique`,
      },
      {
        '@type': 'HowToStep',
        position: 2,
        name: 'Pay in $ via Binance Pay or BEP20 (BSC) and upload proof',
        text: 'Transfer the exact USD amount via Binance Pay QR Code / Pay ID or BNB Smart Chain (BEP20), then upload your payment screenshot on the order page.',
        url: `${siteUrl}/boutique`,
      },
      {
        '@type': 'HowToStep',
        position: 3,
        name: 'Receive credentials & activation guide in your Client Area',
        text: 'Admin verification takes up to 24 hours maximum. Once validated, your login credentials, subscription code, full setup guide, and live Admin Chat unlock in your Client Area.',
        url: `${siteUrl}/guide`,
      },
    ],
  };
}

export function buildGuideHowToJsonLd() {
  const siteUrl = getSiteUrl();
  const guideUrl = `${siteUrl}/guide`;
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    '@id': `${guideUrl}#howto-install`,
    name: 'How to Install & Activate IPTV via Xtream Codes API or M3U on Smart TV, FireStick & Android TV',
    description:
      'Universal 4-step guide to setting up your 12-month Maxxstram IPTV credentials on Samsung/LG Smart TVs, Android TV, Xiaomi Mi Box, Amazon Fire TV Stick, Apple TV, iOS/Android, and PC/Mac.',
    totalTime: 'PT5M',
    tool: [
      { '@type': 'HowToTool', name: 'IPTV Smarters Pro, TiviMate, XCIPTV, or IBO Player' },
      { '@type': 'HowToTool', name: 'Xtream Codes API credentials or M3U Playlist link' },
    ],
    step: [
      {
        '@type': 'HowToStep',
        position: 1,
        name: 'Install a compatible IPTV player app',
        text: 'Download IPTV Smarters Pro, TiviMate, XCIPTV, or IBO Player from the Samsung/LG TV Store, Google Play Store, Apple App Store, or via Downloader on Fire TV Stick.',
        url: `${guideUrl}#xtream-steps`,
      },
      {
        '@type': 'HowToStep',
        position: 2,
        name: 'Choose Login with Xtream Codes API or M3U',
        text: 'Open the player and select Login with Xtream Codes API (recommended for instant EPG & Catch-Up) or Load Your Playlist URL (M3U).',
        url: `${guideUrl}#xtream-steps`,
      },
      {
        '@type': 'HowToStep',
        position: 3,
        name: 'Enter your Maxxstram credentials from your Client Area',
        text: 'Copy your Server URL, Username, and Password (or activation code) directly from My Subscriptions or Admin Chat in your Client Area.',
        url: `${guideUrl}#xtream-steps`,
      },
      {
        '@type': 'HowToStep',
        position: 4,
        name: 'Refresh Live TV, Sports & 4K VOD channels',
        text: 'Save the profile and reload channels and EPG. Your 12-month subscription is now ready with direct renewal inside your Client Area.',
        url: `${guideUrl}#xtream-steps`,
      },
    ],
  };
}

export function buildGuideTechArticleJsonLd() {
  const siteUrl = getSiteUrl();
  const guideUrl = `${siteUrl}/guide`;
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    '@id': `${guideUrl}#article`,
    headline: 'Complete IPTV Setup & Device Compatibility Guide (2026)',
    description:
      'Step-by-step instructions for setting up MovieTop IPTV, Shark IPTV 4K, Alpha ACs, Sonic TV, SmartX2 4K Ultra HD, Matador Pro, Xstream IPTV, MMTV, and Mi Star IPTV on all devices.',
    url: guideUrl,
    image: `${siteUrl}/opengraph-image`,
    datePublished: '2026-01-01T00:00:00Z',
    dateModified: '2026-12-05T00:00:00Z',
    mainEntityOfPage: {
      '@id': `${guideUrl}#webpage`,
    },
    author: {
      '@id': `${siteUrl}/#organization`,
    },
    publisher: {
      '@id': `${siteUrl}/#organization`,
    },
    inLanguage: 'en',
  };
}

export function buildCatalogItemListJsonLd(list: Product[] = PRODUCTS) {
  const siteUrl = getSiteUrl();
  const canonicalList = getCanonicalEnglishProducts(list);

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${siteUrl}/boutique#catalog`,
    name: 'Maxxstram IPTV Store — 12-Month IPTV & Streaming Catalog',
    url: `${siteUrl}/boutique`,
    numberOfItems: canonicalList.length,
    itemListElement: canonicalList.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${siteUrl}/produit/${product.slug}`,
      name: product.name,
      item: {
        '@type': 'Product',
        name: product.name,
        description: product.description,
        category: product.categoryLabel,
        image: product.imageUrl
          ? absoluteUrl(product.imageUrl)
          : `${siteUrl}/produit/${product.slug}/opengraph-image`,
        url: `${siteUrl}/produit/${product.slug}`,
        brand: {
          '@type': 'Brand',
          name: product.name,
        },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: String(product.rating),
          reviewCount: String(product.reviewsCount),
          bestRating: '5',
          worstRating: '1',
        },
        offers: {
          '@type': 'Offer',
          price: String(product.startingPriceUsdt),
          priceCurrency: 'USD',
          priceValidUntil: '2027-12-31',
          availability: 'https://schema.org/InStock',
          url: `${siteUrl}/produit/${product.slug}`,
        },
      },
    })),
  };
}

export function buildProductJsonLd(rawProduct: Product) {
  const product = translateProductStatic(rawProduct, 'en');
  const siteUrl = getSiteUrl();
  const productUrl = `${siteUrl}/produit/${product.slug}`;
  const productImage = product.imageUrl
    ? absoluteUrl(product.imageUrl)
    : `${productUrl}/opengraph-image`;
  const prices = product.accountTypes.map(
    (acc) => product.startingPriceUsdt + acc.priceDelta
  );
  const lowPrice = Math.min(...prices, product.startingPriceUsdt);
  const highPrice = Math.max(...prices, product.startingPriceUsdt);

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${productUrl}#product`,
    mainEntityOfPage: {
      '@id': `${productUrl}#webpage`,
    },
    name: `${product.name} — 12 Months Annual Subscription`,
    sku: product.id,
    mpn: product.slug.toUpperCase(),
    category: `Digital Subscriptions > ${product.categoryLabel}`,
    description: product.description,
    image: [productImage, `${productUrl}/opengraph-image`],
    url: productUrl,
    brand: {
      '@type': 'Brand',
      name: product.name,
    },
    additionalProperty: product.specs.map((spec) => ({
      '@type': 'PropertyValue',
      name: spec.label,
      value: spec.value,
    })),
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: String(product.rating),
      reviewCount: String(product.reviewsCount),
      bestRating: '5',
      worstRating: '1',
    },
    offers:
      lowPrice === highPrice
        ? {
            '@type': 'Offer',
            url: productUrl,
            priceCurrency: 'USD',
            price: String(lowPrice),
            priceValidUntil: '2027-12-31',
            availability: 'https://schema.org/InStock',
            itemCondition: 'https://schema.org/NewCondition',
            shippingDetails: DIGITAL_SHIPPING_DETAILS,
            hasMerchantReturnPolicy: DIGITAL_RETURN_POLICY,
            seller: {
              '@id': `${siteUrl}/#organization`,
            },
          }
        : {
            '@type': 'AggregateOffer',
            url: productUrl,
            priceCurrency: 'USD',
            lowPrice: String(lowPrice),
            highPrice: String(highPrice),
            offerCount: String(product.accountTypes.length),
            availability: 'https://schema.org/InStock',
            offers: product.accountTypes.map((acc) => ({
              '@type': 'Offer',
              name: acc.label,
              url: productUrl,
              priceCurrency: 'USD',
              price: String(product.startingPriceUsdt + acc.priceDelta),
              priceValidUntil: '2027-12-31',
              availability: 'https://schema.org/InStock',
              itemCondition: 'https://schema.org/NewCondition',
              shippingDetails: DIGITAL_SHIPPING_DETAILS,
              hasMerchantReturnPolicy: DIGITAL_RETURN_POLICY,
            })),
            seller: {
              '@id': `${siteUrl}/#organization`,
            },
          },
  };
}

export function buildProductHowToJsonLd(rawProduct: Product) {
  const product = translateProductStatic(rawProduct, 'en');
  const steps = getProductSetupSteps(product);
  if (steps.length === 0) return null;
  const siteUrl = getSiteUrl();
  const productUrl = `${siteUrl}/produit/${product.slug}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    '@id': `${productUrl}#howto`,
    name: `How to Set Up & Activate ${product.name} (12 Months)`,
    description: `Quick setup guide for ${product.name} on Smart TV, Android TV, Xiaomi Mi Box, Fire TV Stick, Apple TV, iOS/Android, and PC/Mac.`,
    totalTime: 'PT5M',
    step: steps.map((text, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      name: `Step ${idx + 1}`,
      text,
      url: `${productUrl}#setup-guide`,
    })),
  };
}

export function buildProductFaqJsonLd(rawProduct: Product) {
  const product = translateProductStatic(rawProduct, 'en');
  const siteUrl = getSiteUrl();
  const productUrl = `${siteUrl}/produit/${product.slug}`;
  const items = getProductFaqItems(product);

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${productUrl}#faq`,
    isPartOf: {
      '@id': `${productUrl}#webpage`,
    },
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function buildBreadcrumbJsonLd(
  items: { name: string; path: string }[]
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
