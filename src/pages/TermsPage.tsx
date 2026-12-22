import React from 'react';
import { Link } from 'react-router-dom';
import { Landmark, ShieldCheck, ArrowRight } from 'lucide-react';
import { useContent } from '../context/ContentContext';

export const TermsPage: React.FC = () => {
  const { content } = useContent();
  const { terms } = content.pages;

  return (
    <div className="mx-auto max-w-5xl px-5 py-14 lg:px-8 lg:py-20">
      {/* Header */}
      <div className="max-w-3xl">
        <p className="text-[11px] tracking-[0.24em] uppercase text-[#9A8465]">{terms.eyebrow}</p>
        <h1 className="mt-3 font-editorial text-5xl font-light text-[#1C1B19] sm:text-6xl">
          {terms.title}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#57534D]">{terms.subtitle}</p>
      </div>

      {/* Institutional Wire Highlight */}
      <div className="mt-10 flex items-start gap-4 border border-[#9A8465]/60 bg-[#1C1B19] p-6 text-[#F7F5F0]">
        <Landmark className="mt-0.5 h-6 w-6 shrink-0 text-[#9A8465]" />
        <p className="text-sm leading-relaxed text-[#EBE6DC]">{terms.bannerHighlight}</p>
      </div>

      {/* Wire Governance Summary Grid */}
      <section className="mt-10 border border-[#DDD6C8] bg-[#FAF8F4] p-7">
        <h2 className="font-editorial text-3xl text-[#1C1B19]">{terms.bankWireBox.title}</h2>
        <p className="mt-2 text-xs leading-relaxed text-[#6E6A63]">{terms.bankWireBox.note}</p>

        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          {terms.bankWireBox.items.map((item, idx) => (
            <div key={idx} className="border border-[#EBE6DC] bg-[#F7F5F0] p-4">
              <dt className="text-[10px] tracking-[0.2em] uppercase text-[#9A8465]">
                {item.label}
              </dt>
              <dd className="mt-1.5 text-xs font-medium text-[#1C1B19]">{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Numbered Trade Clauses */}
      <section className="mt-14 divide-y divide-[#DDD6C8] border-y border-[#DDD6C8]">
        {terms.sections.map((sec) => (
          <div key={sec.id} className="grid gap-6 py-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <span className="font-editorial text-4xl text-[#9A8465]">{sec.number}</span>
              <h3 className="mt-2 font-editorial text-2xl leading-snug text-[#1C1B19]">
                {sec.title}
              </h3>
              <p className="mt-2 text-xs text-[#7B674B]">{sec.summary}</p>
            </div>
            <div className="space-y-4 text-sm leading-relaxed text-[#4C4842] md:col-span-8">
              {sec.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* Bottom CTA */}
      <div className="mt-12 flex flex-col items-start justify-between gap-5 border border-[#DDD6C8] bg-[#EBE6DC]/60 p-7 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#9A8465]" />
          <div>
            <p className="font-editorial text-2xl text-[#1C1B19]">
              Ready to Inspect Your First Allocation in Daylight?
            </p>
            <p className="mt-1 text-xs text-[#6E6A63]">
              Request a live viewing or begin with our Curated Grading Reference Sample Kit.
            </p>
          </div>
        </div>
        <Link
          to="/contact"
          className="inline-flex shrink-0 items-center gap-2 bg-[#1C1B19] px-6 py-3.5 text-[11px] tracking-[0.2em] uppercase text-[#F7F5F0] transition hover:bg-[#3A3732]"
        >
          <span>Contact Trade Desk</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
};
