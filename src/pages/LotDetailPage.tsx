import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Check, Plus, ShieldCheck, Sun, Film } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { useInquiry } from '../context/InquiryContext';
import { MediaFrame } from '../components/MediaFrame';
import { LotCard } from '../components/LotCard';
import { resolveAssetUrl } from '../lib/supabase';

export const LotDetailPage: React.FC = () => {
  const { lotId } = useParams();
  const { content } = useContent();
  const { addLot, hasLot } = useInquiry();

  const lot = content.catalog.lots.find((l) => l.id === lotId);
  const [selectedMediaIdx, setSelectedMediaIdx] = useState(0);
  const [desiredQty, setDesiredQty] = useState(lot?.specs.moq || '');
  const [drillingNote, setDrillingNote] = useState('Undrilled (Default)');

  if (!lot) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-24 text-center">
        <p className="font-editorial text-4xl text-[#1C1B19]">Lot Not Found</p>
        <p className="mt-3 text-sm text-[#6E6A63]">
          This allocation may have been privately reserved or updated.
        </p>
        <Link
          to="/catalog"
          className="mt-6 inline-flex items-center gap-2 border border-[#1C1B19] px-6 py-3 text-xs tracking-[0.18em] uppercase text-[#1C1B19]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return to Archive</span>
        </Link>
      </div>
    );
  }

  const activeMedia = lot.media[selectedMediaIdx] || lot.media[0];
  const inBrief = hasLot(lot.id);
  const showPrice = !content.brand.hideAllPrices || lot.showPriceOverride;
  const relatedLots = content.catalog.lots.filter((l) => l.id !== lot.id).slice(0, 3);

  const specRows: Array<[string, string]> = [
    ['Diameter / Size', lot.specs.sizeMm],
    ['Shape', lot.specs.shape],
    ['Luster Grade', lot.specs.luster],
    ['Natural Overtone', lot.specs.overtone],
    ['Surface Cleanliness', lot.specs.surface],
    ['Nacre Integrity', lot.specs.nacre],
    ['Origin', lot.specs.origin],
    ['Drilling Options', lot.specs.drillingOptions],
    ['Minimum Order (MOQ)', lot.specs.moq],
    ['Current Allocation', lot.specs.availableQuantity],
    ['Lab Certification', lot.specs.certification],
  ];

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-16">
      {/* Breadcrumb */}
      <Link
        to="/catalog"
        className="inline-flex items-center gap-2 text-[11px] tracking-[0.18em] uppercase text-[#6E6A63] transition hover:text-[#1C1B19]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Wholesale Archive</span>
      </Link>

      {/* Main Split */}
      <div className="mt-8 grid gap-12 lg:grid-cols-12">
        {/* Left: Natural-Light Photo & Video Gallery */}
        <div className="lg:col-span-6">
          {activeMedia && (
            <MediaFrame
              media={activeMedia}
              aspectClass="aspect-[4/5]"
              autoPlayLoop={activeMedia.type === 'video'}
              controls={activeMedia.type === 'video'}
              showCaption
              className="border border-[#DDD6C8]"
            />
          )}

          {lot.media.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3">
              {lot.media.map((m, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedMediaIdx(idx)}
                  className={`relative overflow-hidden border transition ${
                    selectedMediaIdx === idx
                      ? 'border-[#1C1B19] ring-1 ring-[#1C1B19]'
                      : 'border-[#DDD6C8] opacity-75 hover:opacity-100'
                  }`}
                >
                  {m.type === 'video' ? (
                    <div className="relative aspect-square bg-[#1C1B19]">
                      {m.poster ? (
                        <img
                          src={resolveAssetUrl(m.poster)}
                          alt={m.alt}
                          className="h-full w-full object-cover opacity-80"
                        />
                      ) : (
                        <video
                          src={resolveAssetUrl(m.url)}
                          muted
                          className="h-full w-full object-cover opacity-80"
                        />
                      )}
                      <span className="absolute inset-0 flex items-center justify-center text-[#F7F5F0]">
                        <Film className="h-5 w-5" />
                      </span>
                    </div>
                  ) : (
                    <img
                      src={resolveAssetUrl(m.url)}
                      alt={m.alt}
                      className="aspect-square w-full object-cover"
                    />
                  )}
                </button>
              ))}
            </div>
          )}

          <div className="mt-5 flex items-start gap-3 border border-[#DDD6C8] bg-[#EBE6DC]/55 p-4 text-xs leading-relaxed text-[#57534D]">
            <Sun className="mt-0.5 h-4 w-4 shrink-0 text-[#9A8465]" />
            <div>
              <p className="font-medium text-[#1C1B19]">Pre-Wire Natural Daylight Verification</p>
              <p className="mt-1">{lot.verificationNote}</p>
            </div>
          </div>
        </div>

        {/* Right: Technical Trade Details & Inquiry Box */}
        <div className="lg:col-span-6">
          <div className="flex items-center gap-3 text-[11px] tracking-[0.2em] uppercase text-[#9A8465]">
            <span>{lot.lotCode}</span>
            <span>·</span>
            <span>{lot.categoryLabel}</span>
          </div>

          <h1 className="mt-3 font-editorial text-4xl font-light leading-tight text-[#1C1B19] sm:text-5xl">
            {lot.title}
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-[#57534D]">{lot.fullDescription}</p>

          {/* Confidential Pricing Bar */}
          <div className="mt-6 border-y border-[#DDD6C8] py-4">
            <p className="text-[10px] tracking-[0.2em] uppercase text-[#8A847A]">
              Wholesale Pricing
            </p>
            <p className="mt-1 font-editorial text-2xl text-[#1C1B19]">
              {showPrice && lot.indicativePriceNote
                ? lot.indicativePriceNote
                : content.brand.priceHiddenLabel}
            </p>
          </div>

          {/* Add to Inquiry Brief Form */}
          <div className="mt-6 border border-[#DDD6C8] bg-[#FAF8F4] p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[10px] tracking-[0.18em] uppercase text-[#6E6A63]">
                  Desired Quantity / Parcel Size
                </label>
                <input
                  type="text"
                  value={desiredQty}
                  onChange={(e) => setDesiredQty(e.target.value)}
                  placeholder={lot.specs.moq}
                  className="mt-1.5 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs text-[#1C1B19] focus:border-[#9A8465] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] tracking-[0.18em] uppercase text-[#6E6A63]">
                  Drilling Specification
                </label>
                <select
                  value={drillingNote}
                  onChange={(e) => setDrillingNote(e.target.value)}
                  className="mt-1.5 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs text-[#1C1B19] focus:border-[#9A8465] focus:outline-none"
                >
                  <option value="Undrilled (Default)">Undrilled (Default)</option>
                  <option value="Half-Drilled (0.7mm–0.8mm)">Half-Drilled (0.7mm–0.8mm)</option>
                  <option value="Half-Drilled (0.9mm–1.0mm)">Half-Drilled (0.9mm–1.0mm)</option>
                  <option value="Full-Drilled (Standard 0.8mm)">Full-Drilled (Standard 0.8mm)</option>
                  <option value="Custom — Specify on Video Call">Custom — Specify on Video Call</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={() => addLot(lot, { desiredQty, drillingNote })}
              className="mt-5 flex w-full items-center justify-center gap-2 bg-[#1C1B19] px-6 py-3.5 text-xs tracking-[0.2em] uppercase text-[#F7F5F0] transition hover:bg-[#3A3732]"
            >
              {inBrief ? (
                <>
                  <Check className="h-4 w-4 text-[#9A8465]" />
                  <span>Update & Open Inquiry Brief</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  <span>Add Lot to Private Inquiry Brief</span>
                </>
              )}
            </button>

            <div className="mt-4 flex items-start gap-2.5 text-[11px] leading-relaxed text-[#6E6A63]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#9A8465]" />
              <span>
                Settled exclusively via{' '}
                <strong className="font-medium text-[#1C1B19]">T/T Bank Wire (SWIFT)</strong> after
                you approve the exact-lot natural daylight video. All approved allocations are final
                sale.
              </span>
            </div>
          </div>

          {/* Full Technical Specs */}
          <div className="mt-8">
            <h2 className="text-[11px] tracking-[0.22em] uppercase text-[#9A8465]">
              Technical Specification Sheet
            </h2>
            <dl className="mt-4 divide-y divide-[#DDD6C8] border-y border-[#DDD6C8]">
              {specRows.map(([label, value]) => (
                <div key={label} className="grid grid-cols-12 gap-3 py-3 text-xs">
                  <dt className="col-span-5 text-[#6E6A63]">{label}</dt>
                  <dd className="col-span-7 font-medium text-[#1C1B19]">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* Related Lots */}
      {relatedLots.length > 0 && (
        <section className="mt-20 border-t border-[#DDD6C8] pt-16">
          <h2 className="font-editorial text-3xl font-light text-[#1C1B19]">
            Other Available Allocations
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedLots.map((rel) => (
              <LotCard key={rel.id} lot={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
