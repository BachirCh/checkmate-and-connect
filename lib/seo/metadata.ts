import type { Metadata } from 'next';
import { site } from '@/lib/site';

/**
 * The card WhatsApp, LinkedIn and others show beside a shared link. WhatsApp
 * may crop it to a square, so the artwork keeps everything in the centre, and
 * it stays well under WhatsApp's file-size limit. Previews are cached by URL:
 * give a redesigned image a new filename.
 */
const shareImage = {
  url: '/og/checkmate-connect.jpg',
  width: 1200,
  height: 630,
  type: 'image/jpeg',
  alt: `${site.name}, Casablanca startup community`,
};

type PageMetadata = {
  /** Page name without the site name, which is appended. Omit on the home page. */
  title?: string;
  description: string;
  path: `/${string}`;
  robots?: Metadata['robots'];
};

/**
 * Complete metadata for one page. Next.js replaces `openGraph` and `twitter`
 * wholesale when a page sets them and inherits the parent's when it does not,
 * so every page goes through here to get its own text and keep the image.
 */
export function pageMetadata({ title, description, path, robots }: PageMetadata): Metadata {
  const fullTitle = title
    ? `${title} | ${site.name}`
    : `${site.name} | Casablanca's weekly startup community`;

  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      type: 'website',
      locale: site.locale,
      siteName: site.name,
      images: [shareImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [shareImage],
    },
    ...(robots && { robots }),
  };
}
