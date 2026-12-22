export type MediaType = 'image' | 'video';

export interface MediaAsset {
  type: MediaType;
  url: string;
  poster?: string;
  alt: string;
  caption?: string;
}

export interface BrandContent {
  name: string;
  tagline: string;
  originLabel: string;
  announcementBar: string;
  showAnnouncementBar: boolean;
  hideAllPrices: boolean;
  priceHiddenLabel: string;
  contact: {
    email: string;
    whatsappNumber: string;
    whatsappDisplay: string;
    wechatId: string;
    address: string;
    businessHours: string;
    responseSla: string;
  };
  bankWireSummary: {
    methodLabel: string;
    currencies: string;
    minimumOrderValue: string;
    lotHoldHours: string;
    inspectionPromise: string;
  };
  footerNote: string;
}

export type HomeModuleType =
  | 'hero'
  | 'proofStrip'
  | 'collections'
  | 'daylightStandard'
  | 'featuredLots'
  | 'sampleKitBanner'
  | 'wholesaleProcess'
  | 'privateViewingCta';

export interface HomeModuleConfig {
  id: string;
  type: HomeModuleType;
  labelZh: string;
  enabled: boolean;
}

export interface HomeContent {
  modules: HomeModuleConfig[];
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    primaryCtaLabel: string;
    primaryCtaTo: string;
    secondaryCtaLabel: string;
    secondaryCtaTo: string;
    media: MediaAsset;
    daylightNote: string;
  };
  proofStrip: {
    items: Array<{
      metric: string;
      label: string;
      detail: string;
    }>;
  };
  collections: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: Array<{
      id: string;
      categoryKey: string;
      title: string;
      subtitle: string;
      sizeRange: string;
      media: MediaAsset;
    }>;
  };
  daylightStandard: {
    eyebrow: string;
    title: string;
    lead: string;
    body: string[];
    bullets: Array<{
      title: string;
      description: string;
    }>;
    primaryMedia: MediaAsset;
    secondaryMedia: MediaAsset;
  };
  featuredLots: {
    eyebrow: string;
    title: string;
    subtitle: string;
  };
  sampleKitBanner: {
    eyebrow: string;
    title: string;
    description: string;
    highlights: string[];
    ctaLabel: string;
    lotId: string;
    media: MediaAsset;
  };
  wholesaleProcess: {
    eyebrow: string;
    title: string;
    subtitle: string;
    steps: Array<{
      stepNumber: string;
      title: string;
      description: string;
    }>;
  };
  privateViewingCta: {
    eyebrow: string;
    title: string;
    description: string;
    primaryButton: string;
    secondaryButton: string;
  };
}

export interface PearlLot {
  id: string;
  lotCode: string;
  title: string;
  category: 'edison' | 'baroque' | 'strands' | 'pairs' | 'sample-kit';
  categoryLabel: string;
  featured: boolean;
  inStock: boolean;
  isSampleKit?: boolean;
  shortDescription: string;
  fullDescription: string;
  specs: {
    sizeMm: string;
    shape: string;
    luster: string;
    overtone: string;
    surface: string;
    nacre: string;
    origin: string;
    drillingOptions: string;
    moq: string;
    availableQuantity: string;
    certification: string;
  };
  showPriceOverride?: boolean;
  indicativePriceNote?: string;
  verificationNote: string;
  media: MediaAsset[];
}

export interface CatalogContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  categories: Array<{
    key: string;
    label: string;
  }>;
  lots: PearlLot[];
}

export interface GradingTier {
  code: string;
  name: string;
  lusterDesc: string;
  surfaceDesc: string;
  shapeDesc: string;
  idealFor: string;
  media: MediaAsset;
}

export interface TermsSection {
  id: string;
  number: string;
  title: string;
  summary: string;
  paragraphs: string[];
}

export interface PagesContent {
  grading: {
    eyebrow: string;
    title: string;
    subtitle: string;
    philosophyTitle: string;
    philosophyText: string;
    daylightSpecs: Array<{ label: string; value: string }>;
    tiers: GradingTier[];
    labNoteTitle: string;
    labNoteBody: string;
  };
  terms: {
    eyebrow: string;
    title: string;
    subtitle: string;
    bannerHighlight: string;
    sections: TermsSection[];
    bankWireBox: {
      title: string;
      note: string;
      items: Array<{ label: string; value: string }>;
    };
  };
  origin: {
    eyebrow: string;
    title: string;
    subtitle: string;
    heroMedia: MediaAsset;
    storyBlocks: Array<{
      heading: string;
      body: string;
    }>;
    atelierGallery: MediaAsset[];
  };
  contact: {
    eyebrow: string;
    title: string;
    subtitle: string;
    formTitle: string;
    formSubtitle: string;
    privacyNote: string;
  };
}

export interface SiteContentBundle {
  brand: BrandContent;
  home: HomeContent;
  catalog: CatalogContent;
  pages: PagesContent;
}
