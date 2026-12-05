import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Mon Compte Client',
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function CompteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
