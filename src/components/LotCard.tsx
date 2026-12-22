import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, Check, Film, ArrowUpRight } from 'lucide-react';
import type { PearlLot } from '../types/content';
import { useInquiry } from '../context/InquiryContext';
import { useContent } from '../context/ContentContext';
import { MediaFrame } from './MediaFrame';

interface LotCardProps {
  lot: PearlLot;
}

export const LotCard: React.FC<LotCardProps> = ({ lot }) => {
  const { addLot, hasLot } = useInquiry();
  const { content } = useContent();
  const inBrief = hasLot(lot.id);
  const primaryMedia = lot.media[0] || {
    type: 'image' as const,
    url: '/media/edison-rounds.svg',
    alt: lot.title,
  };
  const hasVideo = lot.media.some((m) => m.type === 'video');
  const showPrice = !content.brand.hideAllPrices || lot.showPriceOverride;

  return (
    <article className="group flex flex-col border border-[#DDD6C8] bg-[#FAF8F4] transition hover:border-[#9A8465]">
      {/* Media */}
      <Link to={`/catalog/${lot.id}`} className="relative block overflow-hidden">
        <MediaFrame
          media={primaryMedia}
          aspectClass="aspect-[4/5]"
          autoPlayLoop={primaryMedia.type === 'video'}
          className="transition duration-700 group-hover:scale-[1.02]"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="bg-[#1C1B19]/80 px-2.5 py-1 text-[10px] tracking-[0.18em] uppercase text-[#F7F5F0] backdrop-blur-sm">
            {lot.lotCode}
          </span>
          {lot.isSampleKit && (
            <span className="bg-[#9A8465] px-2.5 py-1 text-[10px] tracking-[0.16em] uppercase text-[#F7F5F0]">
              Sample Kit
            </span>
          )}
          {hasVideo && (
            <span className="inline-flex items-center gap-1 bg-[#F7F5F0]/90 px-2 py-1 text-[10px] tracking-[0.12em] uppercase text-[#1C1B19]">
              <Film className="h-3 w-3 text-[#9A8465]" />
              Video
            </span>
          )}
        </div>
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between text-[10px] tracking-[0.18em] uppercase text-[#9A8465]">
          <span>{lot.categoryLabel}</span>
          <span>{lot.inStock ? 'Available' : 'Allocated'}</span>
        </div>

        <Link to={`/catalog/${lot.id}`} className="mt-2 block">
          <h3 className="font-editorial text-2xl leading-snug text-[#1C1B19] transition group-hover:text-[#7B674B]">
            {lot.title}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#6E6A63]">
          {lot.shortDescription}
        </p>

        {/* Key Specs */}
        <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 border-y border-[#EBE6DC] py-3 text-[11px]">
          <div>
            <dt className="text-[9px] tracking-[0.16em] uppercase text-[#8A847A]">Size</dt>
            <dd className="mt-0.5 font-medium text-[#1C1B19]">{lot.specs.sizeMm}</dd>
          </div>
          <div>
            <dt className="text-[9px] tracking-[0.16em] uppercase text-[#8A847A]">Luster</dt>
            <dd className="mt-0.5 truncate font-medium text-[#1C1B19]">{lot.specs.luster}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-[9px] tracking-[0.16em] uppercase text-[#8A847A]">MOQ</dt>
            <dd className="mt-0.5 text-[#3A3732]">{lot.specs.moq}</dd>
          </div>
        </dl>

        {/* Confidential Price Label */}
        <div className="mt-3 text-[11px] tracking-[0.06em] text-[#7B674B]">
          {showPrice && lot.indicativePriceNote
            ? lot.indicativePriceNote
            : content.brand.priceHiddenLabel}
        </div>

        {/* Actions */}
        <div className="mt-4 flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => addLot(lot)}
            className={`flex flex-1 items-center justify-center gap-1.5 px-3 py-2.5 text-[10px] tracking-[0.18em] uppercase transition ${
              inBrief
                ? 'border border-[#9A8465] bg-[#EBE6DC] text-[#1C1B19]'
                : 'bg-[#1C1B19] text-[#F7F5F0] hover:bg-[#3A3732]'
            }`}
          >
            {inBrief ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#7B674B]" />
                <span>In Inquiry Brief</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                <span>Add to Brief</span>
              </>
            )}
          </button>
          <Link
            to={`/catalog/${lot.id}`}
            className="inline-flex items-center justify-center border border-[#DDD6C8] px-3 py-2.5 text-[10px] tracking-[0.16em] uppercase text-[#1C1B19] transition hover:border-[#1C1B19]"
            aria-label={`Inspect ${lot.title}`}
          >
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
};
