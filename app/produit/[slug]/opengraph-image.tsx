import { ImageResponse } from 'next/og';
import fs from 'fs';
import path from 'path';
import { PRODUCTS } from '@/lib/data';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';

function getLogoDataUri(): string | null {
  try {
    const filePath = path.join(
      process.cwd(),
      'public/assets/aistudio/IMG-20261203-WA0016_1__8485a017.jpg'
    );
    const buffer = fs.readFileSync(filePath);
    return `data:image/jpeg;base64,${buffer.toString('base64')}`;
  } catch {
    return null;
  }
}

export default async function ProductOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = PRODUCTS.find((p) => p.slug === slug);
  const logoDataUri = getLogoDataUri();

  const title = product ? product.name : 'Maxxstram IPTV Subscription';
  const tagline = product
    ? product.shortTagline
    : '12 Months · Live TV, Movies, Series & Sports in 4K UHD';
  const price = product ? `${product.startingPriceUsdt} $` : 'From 10 $';
  const rating = product ? `${product.rating} / 5 (${product.reviewsCount} reviews)` : '4.9 / 5 Verified';
  const category = product ? product.categoryLabel : 'IPTV 12 Months';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 64px',
          background: 'linear-gradient(135deg, #070617 0%, #171142 52%, #0A1D42 100%)',
          color: '#FFFFFF',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {logoDataUri ? (
              <img
                src={logoDataUri}
                alt="Maxxstram"
                width={148}
                height={84}
                style={{
                  width: 148,
                  height: 84,
                  borderRadius: 16,
                  border: '2px solid rgba(139, 92, 246, 0.7)',
                  objectFit: 'cover',
                }}
              />
            ) : (
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'linear-gradient(135deg, #F59E0B 0%, #3B82F6 100%)',
                  fontSize: 30,
                  fontWeight: 900,
                  color: '#FFFFFF',
                }}
              >
                M
              </div>
            )}
            <span style={{ fontSize: 26, fontWeight: 900, letterSpacing: '0.04em' }}>
              MAXXSTRAM IPTV STORE
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              padding: '10px 22px',
              borderRadius: 999,
              background: 'rgba(6, 182, 218, 0.16)',
              border: '1px solid rgba(6, 182, 218, 0.5)',
              color: '#67E8F9',
              fontSize: 18,
              fontWeight: 700,
            }}
          >
            {category}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div
            style={{
              display: 'flex',
              fontSize: 66,
              fontWeight: 900,
              lineHeight: 1.06,
              letterSpacing: '-0.02em',
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 28,
              color: '#C7C5E2',
              lineHeight: 1.35,
              maxWidth: 980,
            }}
          >
            {tagline}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(255,255,255,0.14)',
            paddingTop: 26,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div
              style={{
                display: 'flex',
                padding: '12px 24px',
                borderRadius: 14,
                background: 'linear-gradient(135deg, #8B5CF6 0%, #06B6DA 100%)',
                color: '#FFFFFF',
                fontSize: 26,
                fontWeight: 900,
              }}
            >
              {price} · 12 Months
            </div>
            <div
              style={{
                display: 'flex',
                padding: '12px 20px',
                borderRadius: 14,
                background: 'rgba(245, 158, 11, 0.15)',
                border: '1px solid rgba(245, 158, 11, 0.45)',
                color: '#FDE68A',
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              ★ {rating}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              fontSize: 20,
              color: '#6EE7B7',
              fontWeight: 700,
            }}
          >
            Binance Pay &amp; BEP20 (BSC) ($) · Instant Access
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
