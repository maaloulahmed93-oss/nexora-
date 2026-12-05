import type { MetadataRoute } from 'next';
import { SEO_DEFAULTS } from '@/lib/seo';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SEO_DEFAULTS.siteName,
    short_name: SEO_DEFAULTS.shortName,
    description: SEO_DEFAULTS.defaultDescription,
    start_url: '/',
    display: 'standalone',
    background_color: '#070617',
    theme_color: '#8B5CF6',
    categories: ['entertainment', 'shopping'],
    icons: [
      {
        src: '/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/apple-touch-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  };
}
