import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sun, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { MediaFrame } from '../components/MediaFrame';
import { LotCard } from '../components/LotCard';
import type { HomeModuleConfig } from '../types/content';

export const HomePage: React.FC = () => {
  const { content } = useContent();
  const { home, catalog } = content;
  const featuredLots = catalog.lots.filter((l) => l.featured && !l.isSampleKit).slice(0, 4);

  const renderModule = (mod: HomeModuleConfig) => {
    switch (mod.type) {
      case 'hero':
        return (
          <section key={mod.id} className="relative overflow-hidden border-b border-[#DDD6C8] bg-[#F7F5F0]">
            <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
              {/* Left Editorial Copy */}
              <div className="lg:col-span-5">
                <p className="text-[11px] tracking-[0.24em] uppercase text-[#9A8465]">
                  {home.hero.eyebrow}
                </p>
                <h1 className="mt-4 font-editorial text-5xl font-light leading-[1.06] tracking-[-0.01em] text-[#1C1B19] sm:text-6xl">
                  {home.hero.headline}
                </h1>
                <p className="mt-6 text-sm leading-relaxed text-[#57534D] sm:text-[15px]">
                  {home.hero.subheadline}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Link
                    to={home.hero.primaryCtaTo}
                    className="inline-flex items-center gap-2 bg-[#1C1B19] px-7 py-3.5 text-[11px] tracking-[0.2em] uppercase text-[#F7F5F0] transition hover:bg-[#3A3732]"
                  >
                    <span>{home.hero.primaryCtaLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to={home.hero.secondaryCtaTo}
                    className="inline-flex items-center gap-2 border border-[#1C1B19]/40 px-6 py-3.5 text-[11px] tracking-[0.2em] uppercase text-[#1C1B19] transition hover:border-[#1C1B19] hover:bg-[#EBE6DC]"
                  >
                    <span>{home.hero.secondaryCtaLabel}</span>
                  </Link>
                </div>

                <div className="mt-8 flex items-start gap-2.5 border-t border-[#DDD6C8] pt-5 text-[11px] leading-relaxed text-[#6E6A63]">
                  <Sun className="mt-0.5 h-4 w-4 shrink-0 text-[#9A8465]" />
                  <span>{home.hero.daylightNote}</span>
                </div>
              </div>

              {/* Right Natural-Light Visual */}
              <div className="lg:col-span-7">
                <MediaFrame
                  media={home.hero.media}
                  aspectClass="aspect-[16/10]"
                  autoPlayLoop
                  subtleZoom
                  showCaption
                  className="border border-[#DDD6C8] shadow-sm"
                />
              </div>
            </div>
          </section>
        );

      case 'proofStrip':
        return (
          <section key={mod.id} className="border-b border-[#DDD6C8] bg-[#EBE6DC]/55">
            <div className="mx-auto grid max-w-7xl divide-y divide-[#DDD6C8] px-5 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:px-8">
              {home.proofStrip.items.map((item, idx) => (
                <div key={idx} className="px-4 py-8 lg:px-6">
                  <p className="font-editorial text-2xl text-[#1C1B19]">{item.metric}</p>
                  <p className="mt-1 text-[10px] tracking-[0.2em] uppercase text-[#9A8465]">
                    {item.label}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#6E6A63]">{item.detail}</p>
                </div>
              ))}
            </div>
          </section>
        );

      case 'collections':
        return (
          <section key={mod.id} className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-[11px] tracking-[0.24em] uppercase text-[#9A8465]">
                  {home.collections.eyebrow}
                </p>
                <h2 className="mt-3 font-editorial text-4xl font-light text-[#1C1B19] sm:text-5xl">
                  {home.collections.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#6E6A63]">
                  {home.collections.subtitle}
                </p>
              </div>
              <Link
                to="/catalog"
                className="inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#1C1B19] underline decoration-[#9A8465] underline-offset-8 hover:text-[#7B674B]"
              >
                <span>View Full Archive</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {home.collections.items.map((col) => (
                <Link
                  key={col.id}
                  to={`/catalog?category=${col.categoryKey}`}
                  className="group flex flex-col border border-[#DDD6C8] bg-[#FAF8F4] transition hover:border-[#9A8465]"
                >
                  <MediaFrame
                    media={col.media}
                    aspectClass="aspect-[4/5]"
                    className="transition duration-700 group-hover:scale-[1.02]"
                  />
                  <div className="flex flex-1 flex-col p-5">
                    <span className="text-[10px] tracking-[0.2em] uppercase text-[#9A8465]">
                      {col.sizeRange}
                    </span>
                    <h3 className="mt-1.5 font-editorial text-2xl text-[#1C1B19] transition group-hover:text-[#7B674B]">
                      {col.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#6E6A63]">{col.subtitle}</p>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[10px] tracking-[0.2em] uppercase text-[#1C1B19]">
                      <span>Explore Lots</span>
                      <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        );

      case 'daylightStandard':
        return (
          <section key={mod.id} className="border-y border-[#DDD6C8] bg-[#EBE6DC]/45">
            <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-12 lg:px-8">
              <div className="lg:col-span-6">
                <p className="text-[11px] tracking-[0.24em] uppercase text-[#9A8465]">
                  {home.daylightStandard.eyebrow}
                </p>
                <h2 className="mt-3 font-editorial text-4xl font-light leading-tight text-[#1C1B19] sm:text-5xl">
                  {home.daylightStandard.title}
                </h2>
                <p className="mt-5 font-editorial text-2xl italic text-[#57534D]">
                  “{home.daylightStandard.lead}”
                </p>

                <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#57534D]">
                  {home.daylightStandard.body.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>

                <div className="mt-8 space-y-4 border-t border-[#DDD6C8] pt-6">
                  {home.daylightStandard.bullets.map((b, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#9A8465]" />
                      <div>
                        <h3 className="font-sans text-xs font-medium tracking-[0.14em] uppercase text-[#1C1B19]">
                          {b.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#6E6A63]">
                          {b.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8">
                  <Link
                    to="/grading"
                    className="inline-flex items-center gap-2 border border-[#1C1B19] px-6 py-3 text-[11px] tracking-[0.2em] uppercase text-[#1C1B19] transition hover:bg-[#1C1B19] hover:text-[#F7F5F0]"
                  >
                    <span>Explore Our Grading Protocol</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-12 lg:col-span-6">
                <div className="sm:col-span-12">
                  <MediaFrame
                    media={home.daylightStandard.primaryMedia}
                    aspectClass="aspect-[4/3]"
                    showCaption
                    className="border border-[#DDD6C8]"
                  />
                </div>
                <div className="sm:col-span-7 sm:col-start-6">
                  <MediaFrame
                    media={home.daylightStandard.secondaryMedia}
                    aspectClass="aspect-[4/3]"
                    showCaption
                    className="border border-[#DDD6C8]"
                  />
                </div>
              </div>
            </div>
          </section>
        );

      case 'featuredLots':
        return (
          <section key={mod.id} className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-[11px] tracking-[0.24em] uppercase text-[#9A8465]">
                  {home.featuredLots.eyebrow}
                </p>
                <h2 className="mt-3 font-editorial text-4xl font-light text-[#1C1B19] sm:text-5xl">
                  {home.featuredLots.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#6E6A63]">
                  {home.featuredLots.subtitle}
                </p>
              </div>
              <Link
                to="/catalog"
                className="inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#1C1B19] underline decoration-[#9A8465] underline-offset-8 hover:text-[#7B674B]"
              >
                <span>Browse All Lots</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredLots.map((lot) => (
                <LotCard key={lot.id} lot={lot} />
              ))}
            </div>
          </section>
        );

      case 'sampleKitBanner':
        return (
          <section key={mod.id} className="border-y border-[#DDD6C8] bg-[#1C1B19] text-[#F7F5F0]">
            <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-12 lg:px-8">
              <div className="lg:col-span-5">
                <MediaFrame
                  media={home.sampleKitBanner.media}
                  aspectClass="aspect-[4/5]"
                  className="border border-[#3A3732]"
                />
              </div>
              <div className="lg:col-span-7">
                <p className="text-[11px] tracking-[0.24em] uppercase text-[#9A8465]">
                  {home.sampleKitBanner.eyebrow}
                </p>
                <h2 className="mt-3 font-editorial text-4xl font-light leading-tight text-[#F7F5F0] sm:text-5xl">
                  {home.sampleKitBanner.title}
                </h2>
                <p className="mt-5 text-sm leading-relaxed text-[#C7C1B5]">
                  {home.sampleKitBanner.description}
                </p>

                <ul className="mt-7 space-y-3">
                  {home.sampleKitBanner.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-3 text-xs leading-relaxed text-[#EBE6DC]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#9A8465]" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-9 flex flex-wrap gap-4">
                  <Link
                    to={`/catalog/${home.sampleKitBanner.lotId}`}
                    className="inline-flex items-center gap-2 bg-[#F7F5F0] px-7 py-3.5 text-[11px] tracking-[0.2em] uppercase text-[#1C1B19] transition hover:bg-[#EBE6DC]"
                  >
                    <span>{home.sampleKitBanner.ctaLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/terms"
                    className="inline-flex items-center gap-2 border border-[#6E6A63] px-6 py-3.5 text-[11px] tracking-[0.2em] uppercase text-[#EBE6DC] transition hover:border-[#F7F5F0]"
                  >
                    <span>T/T Wire Terms</span>
                  </Link>
                </div>
              </div>
            </div>
          </section>
        );

      case 'wholesaleProcess':
        return (
          <section key={mod.id} className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-[11px] tracking-[0.24em] uppercase text-[#9A8465]">
                {home.wholesaleProcess.eyebrow}
              </p>
              <h2 className="mt-3 font-editorial text-4xl font-light text-[#1C1B19] sm:text-5xl">
                {home.wholesaleProcess.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#6E6A63]">
                {home.wholesaleProcess.subtitle}
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {home.wholesaleProcess.steps.map((step) => (
                <div
                  key={step.stepNumber}
                  className="flex flex-col border border-[#DDD6C8] bg-[#FAF8F4] p-6"
                >
                  <span className="font-editorial text-4xl text-[#9A8465]">{step.stepNumber}</span>
                  <h3 className="mt-4 font-editorial text-2xl text-[#1C1B19]">{step.title}</h3>
                  <p className="mt-3 text-xs leading-relaxed text-[#6E6A63]">{step.description}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-col items-start justify-between gap-4 border border-[#DDD6C8] bg-[#EBE6DC]/60 px-6 py-5 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#7B674B]" />
                <p className="text-xs leading-relaxed text-[#3A3732]">
                  <strong className="font-medium text-[#1C1B19]">Finality Through Transparency:</strong>{' '}
                  Because you approve the exact natural-daylight video of your allocated pearls before
                  bank transfer, every approved wholesale order is final—zero hidden fees, zero
                  subjective disputes.
                </p>
              </div>
              <Link
                to="/terms"
                className="shrink-0 text-[11px] tracking-[0.18em] uppercase text-[#1C1B19] underline decoration-[#9A8465] underline-offset-4 hover:text-[#7B674B]"
              >
                Full Trade Policy
              </Link>
            </div>
          </section>
        );

      case 'privateViewingCta':
        return (
          <section key={mod.id} className="border-t border-[#DDD6C8] bg-[#EBE6DC]/70">
            <div className="mx-auto max-w-4xl px-5 py-20 text-center lg:px-8">
              <p className="text-[11px] tracking-[0.24em] uppercase text-[#9A8465]">
                {home.privateViewingCta.eyebrow}
              </p>
              <h2 className="mt-3 font-editorial text-4xl font-light text-[#1C1B19] sm:text-5xl">
                {home.privateViewingCta.title}
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#57534D]">
                {home.privateViewingCta.description}
              </p>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 bg-[#1C1B19] px-8 py-4 text-[11px] tracking-[0.2em] uppercase text-[#F7F5F0] transition hover:bg-[#3A3732]"
                >
                  <span>{home.privateViewingCta.primaryButton}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/terms"
                  className="inline-flex items-center gap-2 border border-[#1C1B19]/40 px-7 py-4 text-[11px] tracking-[0.2em] uppercase text-[#1C1B19] transition hover:border-[#1C1B19] hover:bg-[#F7F5F0]"
                >
                  <span>{home.privateViewingCta.secondaryButton}</span>
                </Link>
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div>
      {home.modules.filter((m) => m.enabled).map((mod) => renderModule(mod))}
    </div>
  );
};
