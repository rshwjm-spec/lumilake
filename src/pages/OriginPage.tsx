import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { MediaFrame } from '../components/MediaFrame';

export const OriginPage: React.FC = () => {
  const { content } = useContent();
  const { origin } = content.pages;

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-20">
      {/* Header */}
      <div className="max-w-3xl">
        <p className="text-[11px] tracking-[0.24em] uppercase text-[#9A8465]">{origin.eyebrow}</p>
        <h1 className="mt-3 font-editorial text-5xl font-light leading-tight text-[#1C1B19] sm:text-6xl">
          {origin.title}
        </h1>
        <p className="mt-5 text-sm leading-relaxed text-[#57534D] sm:text-base">
          {origin.subtitle}
        </p>
      </div>

      {/* Hero Editorial Visual */}
      <div className="mt-12">
        <MediaFrame
          media={origin.heroMedia}
          aspectClass="aspect-[16/9]"
          showCaption
          className="border border-[#DDD6C8]"
        />
      </div>

      {/* Story Columns */}
      <section className="mt-16 grid gap-10 border-b border-[#DDD6C8] pb-16 lg:grid-cols-3">
        {origin.storyBlocks.map((block, idx) => (
          <div key={idx} className="space-y-3">
            <span className="text-[10px] tracking-[0.22em] uppercase text-[#9A8465]">
              0{idx + 1}
            </span>
            <h2 className="font-editorial text-3xl font-light text-[#1C1B19]">{block.heading}</h2>
            <p className="text-sm leading-relaxed text-[#57534D]">{block.body}</p>
          </div>
        ))}
      </section>

      {/* Atelier Natural-Light Gallery */}
      <section className="mt-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] tracking-[0.24em] uppercase text-[#9A8465]">
              FROM THE SORTING TABLE
            </p>
            <h2 className="mt-2 font-editorial text-4xl font-light text-[#1C1B19]">
              Unfiltered Daylight Impressions
            </h2>
          </div>
          <Link
            to="/catalog"
            className="inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#1C1B19] underline decoration-[#9A8465] underline-offset-8 hover:text-[#7B674B]"
          >
            <span>Explore Available Lots</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {origin.atelierGallery.map((media, idx) => (
            <MediaFrame
              key={idx}
              media={media}
              aspectClass="aspect-[4/4]"
              showCaption
              className="border border-[#DDD6C8]"
            />
          ))}
        </div>
      </section>
    </div>
  );
};
