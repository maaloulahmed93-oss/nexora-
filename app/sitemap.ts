import type { MetadataRoute } from 'next';
import { PRODUCTS } from '@/lib/data';
import { getAllProductsFromDb } from '@/lib/server/products-db';
import { absoluteUrl, getSiteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();
  const liveProducts = await getAllProductsFromDb().catch(() => PRODUCTS);

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
      images: [`${siteUrl}/opengraph-image`],
    },
    {
      url: `${siteUrl}/boutique`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.95,
      images: [`${siteUrl}/opengraph-image`],
    },
    {
      url: `${siteUrl}/comparatif`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.92,
      images: [`${siteUrl}/opengraph-image`],
    },
    {
      url: `${siteUrl}/guide`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
      images: [`${siteUrl}/opengraph-image`],
    },
  ];

  const productRoutes: MetadataRoute.Sitemap = liveProducts.map((product) => ({
    url: `${siteUrl}/produit/${product.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
    images: product.imageUrl
      ? [
          absoluteUrl(product.imageUrl),
          `${siteUrl}/produit/${product.slug}/opengraph-image`,
        ]
      : [`${siteUrl}/produit/${product.slug}/opengraph-image`],
  }));

  return [...staticRoutes, ...productRoutes];
}
