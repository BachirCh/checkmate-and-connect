import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Public settings that Next.js must inline for browser and Worker builds.
  env: {
    SANITY_PROJECT_ID: process.env.SANITY_PROJECT_ID,
    SANITY_DATASET: process.env.SANITY_DATASET,
    SANITY_API_VERSION: process.env.SANITY_API_VERSION,
    SANITY_STUDIO_URL: process.env.SANITY_STUDIO_URL,
    SUPABASE_URL: process.env.SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY: process.env.SUPABASE_PUBLISHABLE_KEY,
    CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
    SITE_URL: process.env.SITE_URL,
  },
  images: {
    remotePatterns: [
      { protocol: 'https' as const, hostname: 'cdn.sanity.io' },
    ],
    formats: ['image/avif', 'image/webp'] as const,
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb', // Increased for photo uploads (default 1mb too small)
    },
  },
};

export default nextConfig;
