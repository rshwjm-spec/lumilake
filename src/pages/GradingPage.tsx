import React from 'react';
import { Link } from 'react-router-dom';
import { Sun, Award, ArrowRight } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { MediaFrame } from '../components/MediaFrame';

export const GradingPage: React.FC = () => {
  const { content } = useContent();
  const { grading } = content.pages;

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-20">
      {/* Header */}
      <div className="max-w-3xl">
        <p className="text-[11px] tracking-[0.24em] uppercase text-[#9A8465]">{grading.eyebrow}</p>
        <h1 className="mt-3 font-editorial text-5xl font-light text-[#1C1B19] sm:text-6xl">
          {grading.title}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#57534D]">{grading.subtitle}</p>
      </div>

      {/* Natural Daylight Protocol Specs */}
      <section className="mt-12 grid gap-8 border border-[#DDD6C8] bg-[#EBE6DC]/55 p-7 lg:grid-cols-12 lg:p-10">
        <div className="lg:col-span-5">
          <div className="inline-flex items-center gap-2 text-[11px] tracking-[0.2em] uppercase text-[#9A8465]">
            <Sun className="h-4 w-4" />
            <span>Unfiltered Daylight Standard</span>
          </div>
          <h2 className="mt-3 font-editorial text-3xl font-light text-[#1C1B19]">
            {grading.philosophyTitle}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#57534D]">{grading.philosophyText}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
          {grading.daylightSpecs.map((spec, idx) => (
            <div key={idx} className="border border-[#DDD6C8] bg-[#FAF8F4] p-5">
              <p className="text-[10px] tracking-[0.2em] uppercase text-[#9A8465]">{spec.label}</p>
              <p className="mt-2 text-xs leading-relaxed text-[#1C1B19]">{spec.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Grading Tiers */}
      <section className="mt-16 space-y-10">
        {grading.tiers.map((tier) => (
          <article
            key={tier.code}
            className="grid items-center gap-8 border border-[#DDD6C8] bg-[#FAF8F4] p-6 lg:grid-cols-12 lg:p-8"
          >
            <div className="lg:col-span-4">
              <MediaFrame media={tier.media} aspectClass="aspect-[4/4]" />
            </div>
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-baseline gap-4">
                <span className="border border-[#9A8465] px-3 py-1 text-xs tracking-[0.22em] uppercase text-[#7B674B]">
                  {tier.code}
                </span>
                <h3 className="font-editorial text-3xl text-[#1C1B19]">{tier.name}</h3>
              </div>

              <dl className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <dt className="text-[10px] tracking-[0.2em] uppercase text-[#8A847A]">
                    Luster & Orient
                  </dt>
                  <dd className="mt-1.5 text-xs leading-relaxed text-[#3A3732]">
                    {tier.lusterDesc}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] tracking-[0.2em] uppercase text-[#8A847A]">
                    Surface Character
                  </dt>
                  <dd className="mt-1.5 text-xs leading-relaxed text-[#3A3732]">
                    {tier.surfaceDesc}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] tracking-[0.2em] uppercase text-[#8A847A]">
                    Shape & Symmetry
                  </dt>
                  <dd className="mt-1.5 text-xs leading-relaxed text-[#3A3732]">
                    {tier.shapeDesc}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] tracking-[0.2em] uppercase text-[#8A847A]">
                    Recommended Atelier Use
                  </dt>
                  <dd className="mt-1.5 text-xs leading-relaxed text-[#3A3732]">
                    {tier.idealFor}
                  </dd>
                </div>
              </dl>
            </div>
          </article>
        ))}
      </section>

      {/* Lab Certification & Sample Kit CTA */}
      <section className="mt-16 grid gap-6 lg:grid-cols-12">
        <div className="border border-[#DDD6C8] bg-[#FAF8F4] p-7 lg:col-span-7">
          <div className="flex items-center gap-2 text-[11px] tracking-[0.2em] uppercase text-[#9A8465]">
            <Award className="h-4 w-4" />
            <span>Third-Party Verification</span>
          </div>
          <h3 className="mt-3 font-editorial text-3xl text-[#1C1B19]">{grading.labNoteTitle}</h3>
          <p className="mt-3 text-sm leading-relaxed text-[#57534D]">{grading.labNoteBody}</p>
        </div>

        <div className="flex flex-col justify-between bg-[#1C1B19] p-7 text-[#F7F5F0] lg:col-span-5">
          <div>
            <p className="text-[10px] tracking-[0.22em] uppercase text-[#9A8465]">
              Verify In Your Own Light
            </p>
            <h3 className="mt-2 font-editorial text-3xl font-light">
              Order the Curated Grading Reference Sample Kit
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-[#C7C1B5]">
              Inspect our AAAA, Edison Gold, and Metallic Baroque specimens side-by-side at your
              own jewelry bench before wiring for bulk allocations.
            </p>
          </div>
          <Link
            to="/catalog/lot-sample-kit-01"
            className="mt-6 inline-flex w-fit items-center gap-2 bg-[#F7F5F0] px-6 py-3 text-[11px] tracking-[0.2em] uppercase text-[#1C1B19] transition hover:bg-[#EBE6DC]"
          >
            <span>Inspect Sample Kit</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
};
