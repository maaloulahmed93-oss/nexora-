import { ImageResponse } from 'next/og';
import fs from 'fs';
import path from 'path';

export const alt = 'Maxxstram IPTV Store — 12-Month IPTV & 4K Streaming Subscriptions';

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

export default function OpenGraphImage() {
  const logoDataUri = getLogoDataUri();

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
          background: 'linear-gradient(135deg, #070617 0%, #130E36 52%, #0A183B 100%)',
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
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
                  width: 72,
                  height: 72,
                  borderRadius: 36,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'linear-gradient(135deg, #F59E0B 0%, #3B82F6 100%)',
                  fontSize: 36,
                  fontWeight: 900,
                  color: '#FFFFFF',
                }}
              >
                M
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 34, fontWeight: 900, letterSpacing: '0.03em' }}>
                Maxxstram
              </span>
              <span style={{ fontSize: 15, color: '#FCD34D', letterSpacing: '0.16em' }}>
                IPTV STORE
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '10px 22px',
              borderRadius: 999,
              background: 'rgba(139, 92, 246, 0.18)',
              border: '1px solid rgba(139, 92, 246, 0.55)',
              color: '#DDD6FE',
              fontSize: 18,
              fontWeight: 700,
            }}
          >
            12-Month Plans · Instant Delivery
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 980 }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: '-0.02em',
              color: '#FFFFFF',
              display: 'flex',
            }}
          >
            Entertainment Unlimited!
          </div>
          <div
            style={{
              fontSize: 28,
              color: '#C7C5E2',
              lineHeight: 1.35,
              display: 'flex',
            }}
          >
            MovieTop IPTV · Shark IPTV 4K · Alpha ACs · Sonic TV · SmartX2 4K — Live TV, Movies, Series &amp; Sports in 4K UHD.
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div
              style={{
                display: 'flex',
                padding: '10px 20px',
                borderRadius: 14,
                background: 'rgba(245, 158, 11, 0.14)',
                border: '1px solid rgba(245, 158, 11, 0.45)',
                color: '#FCD34D',
                fontSize: 19,
                fontWeight: 700,
              }}
            >
              Binance Pay &amp; BEP20 (BSC) ($)
            </div>
            <div
              style={{
                display: 'flex',
                padding: '10px 20px',
                borderRadius: 14,
                background: 'rgba(16, 185, 129, 0.14)',
                border: '1px solid rgba(16, 185, 129, 0.45)',
                color: '#6EE7B7',
                fontSize: 19,
                fontWeight: 700,
              }}
            >
              From 10 $ / Year
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              fontSize: 20,
              color: '#38BDF8',
              fontWeight: 700,
            }}
          >
            24/7 Support · Multi-Device
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
