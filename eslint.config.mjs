import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypeScript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypeScript,
  {
    // These images already use sized CDN/static assets or a local blob preview.
    files: [
      'app/(public)/about/page.tsx',
      'app/admin/members/components/MemberRow.tsx',
      'components/forms/ImageUpload.tsx',
      'components/home/{CarouselSection,HeroCarousel,SpeakersBand}.tsx',
      'components/members/MemberGrid.tsx',
    ],
    rules: { '@next/next/no-img-element': 'off' },
  },
  globalIgnores([".open-next/**", ".wrangler/**", "dist/**", "coverage/**"]),
]);
