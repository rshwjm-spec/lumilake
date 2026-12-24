# LUMILAKE — Project Context & Agent Instructions

This repository hosts the **LUMILAKE** B2B wholesale independent storefront and Chinese-interface Cloud Content Studio (`/studio`) for exporting high-end **Shanxiahu (Zhuji, Zhejiang) freshwater pearls** to overseas fine jewelry ateliers and luxury buyers.

## Core Business & Design Rules (Never Break)
1. **Target Market**: High-end overseas fine jewelry designers, bespoke houses, and luxury buyers (Quiet Luxury warm alabaster `#F7F5F0` / limestone `#EBE6DC` / obsidian `#1C1B19` / muted champagne `#9A8465` aesthetic).
2. **Authentic Natural-Light Aesthetic**: All photos & videos represent unretouched natural daylight captures. Preserve `MediaFrame.tsx` support for both images and native MP4/MOV/WebM videos across Hero, Collections, Lot Galleries, and Origin pages.
3. **Completely Hidden Wholesale Pricing**: Keep wholesale pricing confidential (`Price on Request — Trade Quote Only`) by default. Use the **Private Inquiry Brief** drawer (`InquiryContext.tsx`) instead of a retail cart/checkout.
4. **Payment & Trade Protocol**: Settlement is strictly **Bank Wire Transfer (T/T SWIFT)** with **Pre-Wire Exact-Lot Natural Daylight Video Sign-Off** leading to **Final Sale** (eliminating unnecessary returns and credit card chargebacks). Never add PayPal/Stripe retail checkout buttons unless explicitly asked.
5. **Curated Grading Reference Sample Kit**: Keep the paid Grading Reference Sample Kit featured for first-time overseas trade partners.
6. **Language Split**:
   - Public storefront (`/`): Refined, understated luxury **English**.
   - Cloud Content Studio (`/#/studio`): Clear, non-technical **Chinese** admin interface.

## Architecture & Cloud Services
- **Frontend**: Vite + React 19 + TypeScript + Tailwind CSS v4 + `HashRouter`.
- **Live Storefront URL**: `https://rshwjm-spec.github.io/lumilake/`
- **Live Cloud Studio URL**: `https://rshwjm-spec.github.io/lumilake/#/studio`
- **Cloud Database & Storage**: Supabase project `lumilake-cms` (`dcfercxvkrodvvesbwqp`, region `ap-southeast-1`):
  - Table `public.site_content`: stores 4 modular JSON rows (`brand`, `home`, `catalog`, `pages`). Public `SELECT`; write restricted via RLS strictly to verified admin email `rshwjm@gmail.com`.
  - Storage Bucket `lumilake-media`: public read; write/upsert/delete restricted via RLS strictly to `rshwjm@gmail.com` (up to 100MB per image/video).
  - Client config: `src/lib/supabase.ts` (uses Supabase publishable key; never commit secret/service_role keys).
- **Asset URL Helper**: Always wrap local `/media/...` or dynamic URLs through `resolveAssetUrl()` in `src/lib/supabase.ts` so subpath deployment (`/lumilake/`) and Supabase Storage `https://...` URLs both resolve cleanly.
- **Deployment**: Pushing/merging to `main` triggers `.github/workflows/deploy-pages.yml` (`VITE_BASE_PATH=/lumilake/`), automatically deploying to GitHub Pages.

## Key Files
- `src/types/content.ts` — Full modular content TypeScript schema
- `src/content/{brand,home,catalog,pages}.json` — Default fallback content
- `src/context/ContentContext.tsx` — Hybrid Supabase Cloud + local dev state & auth sync
- `src/pages/StudioPage.tsx` & `src/components/studio/` — Chinese Cloud Admin CMS & Auth Gate
- `src/pages/HomePage.tsx` — Modular homepage renderer controlled by `home.modules[]` (toggleable & reorderable)
- `PROPOSAL.md` — Original luxury B2B strategy proposal
- `USAGE_GUIDE.md` — Chinese daily operations manual
