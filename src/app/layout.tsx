import type { Metadata } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import { CacaoCreamShell } from '@/components/CacaoCreamShell';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-sans-global',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-serif-global',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'The Bakehouse — Artisanal Patisserie & 3D Bakery Experience',
  description:
    'The Bakehouse luxury artisanal bakery powered by Next.js, Three.js, React Three Fiber, and MongoDB. Handcrafted cheesecakes, chocolate truffles, macarons, croissants, and bespoke wedding cakes.',
  icons: {
    icon: 'https://theaudiobooksnook.com/wp-content/uploads/2026/02/red-velvet-cheesecake-cake-red-velvet-cheesecake-article-37435-1.webp',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${cormorant.variable}`}>
      <body className="font-sans bg-[#FBF8F4] text-[#251319] antialiased selection:bg-[#6B0F2B] selection:text-white">
        <CacaoCreamShell>{children}</CacaoCreamShell>
      </body>
    </html>
  );
}
