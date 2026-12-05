import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  const disallowPrivate = [
    '/admin',
    '/api/',
    '/panier',
    '/checkout',
    '/compte',
    '/commande/',
  ];

  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/boutique',
          '/comparatif',
          '/guide',
          '/produit/',
          '/llms.txt',
          '/llms-full.txt',
          '/catalog.json',
        ],
        disallow: disallowPrivate,
      },
      // Search engines
      {
        userAgent: ['Googlebot', 'Googlebot-Image', 'Bingbot', 'DuckDuckBot', 'Yandex'],
        allow: '/',
        disallow: disallowPrivate,
      },
      // Social media preview crawlers (Facebook, WhatsApp, Telegram, X, LinkedIn, Discord)
      {
        userAgent: [
          'facebookexternalhit',
          'Facebot',
          'Twitterbot',
          'WhatsApp',
          'TelegramBot',
          'LinkedInBot',
          'Discordbot',
          'Slackbot',
        ],
        allow: '/',
        disallow: ['/admin', '/api/'],
      },
      // AI Search & GEO engines (ChatGPT, Perplexity, Claude, Gemini/Google-Extended, Applebot, Mistral, You)
      {
        userAgent: [
          'GPTBot',
          'OAI-SearchBot',
          'ChatGPT-User',
          'PerplexityBot',
          'Perplexity-User',
          'ClaudeBot',
          'Claude-Web',
          'anthropic-ai',
          'Google-Extended',
          'Applebot-Extended',
          'Meta-ExternalAgent',
          'Amazonbot',
          'MistralAI-User',
          'YouBot',
          'CCBot',
        ],
        allow: [
          '/',
          '/boutique',
          '/comparatif',
          '/guide',
          '/produit/',
          '/llms.txt',
          '/llms-full.txt',
          '/catalog.json',
        ],
        disallow: disallowPrivate,
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
