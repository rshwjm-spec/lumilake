import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, ArrowRight, ShieldCheck } from 'lucide-react';
import { useInquiry } from '../context/InquiryContext';
import { useContent } from '../context/ContentContext';
import { resolveAssetUrl } from '../lib/supabase';

export const InquiryDrawer: React.FC = () => {
  const { items, isDrawerOpen, closeDrawer, removeLot, updateItem, clearBrief } = useInquiry();
  const { content } = useContent();
  const navigate = useNavigate();

  if (!isDrawerOpen) return null;

  const handleProceedToInquiry = () => {
    closeDrawer();
    navigate('/contact');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#1C1B19]/45 backdrop-blur-[2px]"
        onClick={closeDrawer}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#F7F5F0] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#DDD6C8] px-6 py-5">
          <div>
            <p className="text-[10px] tracking-[0.22em] uppercase text-[#9A8465]">
              Private Trade Brief
            </p>
            <h2 className="font-editorial text-2xl text-[#1C1B19]">
              Selected Lots ({items.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="p-2 text-[#6E6A63] transition hover:text-[#1C1B19]"
            aria-label="Close inquiry drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-editorial text-2xl text-[#1C1B19]">Your Inquiry Brief is Empty</p>
              <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#6E6A63]">
                Add pearl lots or our Curated Grading Sample Kit from the Wholesale Archive to
                request private FOB quotes and natural-daylight videos.
              </p>
              <button
                type="button"
                onClick={() => {
                  closeDrawer();
                  navigate('/catalog');
                }}
                className="mt-6 border border-[#1C1B19] px-6 py-2.5 text-[11px] tracking-[0.18em] uppercase text-[#1C1B19] transition hover:bg-[#1C1B19] hover:text-[#F7F5F0]"
              >
                Explore Wholesale Lots
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {items.map((item) => (
                <div
                  key={item.lotId}
                  className="border border-[#DDD6C8] bg-[#FAF8F4] p-4"
                >
                  <div className="flex gap-3.5">
                    <img
                      src={resolveAssetUrl(item.thumbnailUrl)}
                      alt={item.title}
                      className="h-20 w-16 shrink-0 object-cover bg-[#EBE6DC]"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[10px] tracking-[0.18em] uppercase text-[#9A8465]">
                          {item.lotCode}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeLot(item.lotId)}
                          className="text-[#8A847A] hover:text-[#1C1B19]"
                          aria-label="Remove lot"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <h3 className="mt-0.5 font-editorial text-lg leading-snug text-[#1C1B19]">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-[11px] text-[#6E6A63]">{item.sizeMm}</p>
                    </div>
                  </div>

                  <div className="mt-3.5 grid grid-cols-2 gap-2.5 border-t border-[#EBE6DC] pt-3">
                    <div>
                      <label className="block text-[9px] tracking-[0.16em] uppercase text-[#6E6A63]">
                        Target Quantity
                      </label>
                      <input
                        type="text"
                        value={item.desiredQty}
                        onChange={(e) => updateItem(item.lotId, { desiredQty: e.target.value })}
                        className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-2.5 py-1.5 text-xs text-[#1C1B19] focus:border-[#9A8465] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] tracking-[0.16em] uppercase text-[#6E6A63]">
                        Drilling Preference
                      </label>
                      <input
                        type="text"
                        value={item.drillingNote}
                        onChange={(e) => updateItem(item.lotId, { drillingNote: e.target.value })}
                        className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-2.5 py-1.5 text-xs text-[#1C1B19] focus:border-[#9A8465] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={clearBrief}
                className="text-[11px] tracking-[0.12em] uppercase text-[#8A847A] underline underline-offset-4 hover:text-[#1C1B19]"
              >
                Clear Selected Lots
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-[#DDD6C8] bg-[#EBE6DC]/60 px-6 py-5">
            <div className="mb-4 flex items-start gap-2.5 text-[11px] leading-relaxed text-[#6E6A63]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#9A8465]" />
              <span>
                {content.brand.priceHiddenLabel}. Settlement strictly via{' '}
                <strong className="font-medium text-[#1C1B19]">T/T Bank Wire</strong> following your
                approval of exact-lot daylight videos.
              </span>
            </div>
            <button
              type="button"
              onClick={handleProceedToInquiry}
              className="flex w-full items-center justify-center gap-2 bg-[#1C1B19] px-5 py-3.5 text-xs tracking-[0.2em] uppercase text-[#F7F5F0] transition hover:bg-[#3A3732]"
            >
              <span>Request Quotes & Daylight Video</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
