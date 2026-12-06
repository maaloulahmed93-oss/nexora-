
import type { Metadata, Viewport } from 'next';
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/500.css';
import '@fontsource/dm-sans/700.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/plus-jakarta-sans/800.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/600.css';
import './globals.css';
import { LanguageProvider } from '@/context/language-context';
import { StoreProvider } from '@/context/store-context';
import { AppShell } from '@/components/app-shell';
import {
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
  getSiteUrl,
  SEO_DEFAULTS,
} from '@/lib/seo';
import { getSeoConfigFromDb } from '@/lib/server/seo-db';
import { getSiteSettingsFromDb } from '@/lib/server/settings-db';

const siteUrl = getSiteUrl();

export const viewport: Viewport = {
  themeColor: '#070617',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const [seo, settings] = await Promise.all([
    getSeoConfigFromDb(),
    getSiteSettingsFromDb().catch(() => null),
  ]);
  const brandName = (settings?.siteName || SEO_DEFAULTS.shortName).trim() || SEO_DEFAULTS.shortName;
  const fullSiteName = brandName.toLowerCase().includes('iptv')
    ? brandName
    : `${brandName} IPTV Store`;

  return {
    metadataBase: new URL(siteUrl),
    applicationName: fullSiteName,
    title: {
      default: seo.defaultTitle,
      template: `%s | ${brandName}`,
    },
    description: seo.defaultDescription,
    keywords: seo.keywords,
    authors: [{ name: fullSiteName, url: siteUrl }],
    creator: fullSiteName,
    publisher: fullSiteName,
    category: 'Digital Subscriptions & Streaming',
    referrer: 'origin-when-cross-origin',
    ...(seo.googleSiteVerification || seo.bingSiteVerification
      ? {
          verification: {
            ...(seo.googleSiteVerification
              ? { google: seo.googleSiteVerification }
              : {}),
            ...(seo.bingSiteVerification
              ? { other: { 'msvalidate.01': seo.bingSiteVerification } }
              : {}),
          },
        }
      : {}),
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: '48x48' },
        { url: '/favicon-48x48.png', type: 'image/png', sizes: '48x48' },
        { url: '/favicon-96x96.png', type: 'image/png', sizes: '96x96' },
        { url: '/icon-192x192.png', type: 'image/png', sizes: '192x192' },
      ],
      shortcut: '/favicon.ico',
      apple: [
        { url: '/apple-touch-icon.png', type: 'image/png', sizes: '180x180' },
      ],
    },
    alternates: {
      canonical: '/',
    },
    robots: {
      index: true,
      follow: true,
      nocache: false,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      alternateLocale: ['fr_FR', 'it_IT', 'es_ES', 'ar_TN'],
      url: '/',
      siteName: fullSiteName,
      title: seo.defaultTitle,
      description: seo.defaultDescription,
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.defaultTitle,
      description: seo.defaultDescription,
    },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const organizationJsonLd = buildOrganizationJsonLd();
  const websiteJsonLd = buildWebSiteJsonLd();

  return (
    <html lang="en" className="dark">
      <head>
        <link
          rel="alternate"
          type="text/plain"
          title="LLMs Knowledge Index"
          href="/llms.txt"
        />
        <link
          rel="alternate"
          type="text/plain"
          title="LLMs Full Catalog"
          href="/llms-full.txt"
        />
        <link
          rel="alternate"
          type="application/json"
          title="Catalog Structured JSON Feed"
          href="/catalog.json"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteJsonLd),
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#070617] text-white antialiased selection:bg-[#8B5CF6]/40 selection:text-white flex flex-col"
      >
        <LanguageProvider>
          <StoreProvider>
            <AppShell>{children}</AppShell>
          </StoreProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
