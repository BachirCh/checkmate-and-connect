import type { Metadata } from 'next';
import { Outfit, Figtree } from 'next/font/google';
import { pageMetadata } from '@/lib/seo/metadata';
import { site } from '@/lib/site';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-outfit',
  display: 'swap',
});

const figtree = Figtree({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-figtree',
  display: 'swap',
});

export const metadata: Metadata = {
  // Home page text, also the fallback for routes that set none (such as 404s).
  ...pageMetadata({ description: site.description, path: '/' }),
  metadataBase: new URL(process.env.SITE_URL || site.url),
  keywords: [
    'Casablanca startup community',
    'Morocco startups',
    'founders Casablanca',
    'networking Casablanca',
    'startup meetup Morocco',
    'Commons Zerktouni',
    'Checkmate & Connect',
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${figtree.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-canvas text-ink font-sans antialiased">{children}</body>
    </html>
  );
}
