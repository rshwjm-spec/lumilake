import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Lock } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { LotCard } from '../components/LotCard';

export const CatalogPage: React.FC = () => {
  const { content } = useContent();
  const { catalog, brand } = content;
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'all';
    setActiveCategory(paramCat);
  }, [searchParams]);

  const handleCategoryChange = (key: string) => {
    setActiveCategory(key);
    if (key === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ category: key });
    }
  };

  const filteredLots = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.lots.filter((lot) => {
      const catMatch = activeCategory === 'all' || lot.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        lot.title.toLowerCase().includes(q) ||
        lot.lotCode.toLowerCase().includes(q) ||
        lot.shortDescription.toLowerCase().includes(q) ||
        lot.specs.sizeMm.toLowerCase().includes(q) ||
        lot.specs.overtone.toLowerCase().includes(q)
      );
    });
  }, [catalog.lots, activeCategory, query]);

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-20">
      {/* Header */}
      <div className="max-w-3xl">
        <p className="text-[11px] tracking-[0.24em] uppercase text-[#9A8465]">{catalog.eyebrow}</p>
        <h1 className="mt-3 font-editorial text-5xl font-light text-[#1C1B19] sm:text-6xl">
          {catalog.title}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#57534D]">{catalog.subtitle}</p>
      </div>

      {/* Private Pricing Notice */}
      <div className="mt-8 flex flex-col items-start justify-between gap-3 border border-[#DDD6C8] bg-[#EBE6DC]/60 px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5 text-xs text-[#3A3732]">
          <Lock className="h-4 w-4 shrink-0 text-[#9A8465]" />
          <span>
            <strong className="font-medium text-[#1C1B19]">Confidential Wholesale Pricing:</strong>{' '}
            Prices are intentionally omitted to protect our atelier clients’ retail margins. Add
            lots to your Inquiry Brief for private FOB USD/EUR quotes.
          </span>
        </div>
        <span className="shrink-0 text-[10px] tracking-[0.2em] uppercase text-[#7B674B]">
          {brand.bankWireSummary.methodLabel}
        </span>
      </div>

      {/* Filter Toolbar */}
      <div className="mt-10 flex flex-col justify-between gap-4 border-b border-[#DDD6C8] pb-6 lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-2">
          {catalog.categories.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => handleCategoryChange(cat.key)}
              className={`px-4 py-2 text-[11px] tracking-[0.16em] uppercase transition ${
                activeCategory === cat.key
                  ? 'bg-[#1C1B19] text-[#F7F5F0]'
                  : 'border border-[#DDD6C8] bg-[#FAF8F4] text-[#6E6A63] hover:border-[#9A8465] hover:text-[#1C1B19]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A847A]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by mm, lot code, color..."
            className="w-full border border-[#DDD6C8] bg-[#FAF8F4] py-2 pl-9 pr-3 text-xs text-[#1C1B19] placeholder:text-[#8A847A] focus:border-[#9A8465] focus:outline-none"
          />
        </div>
      </div>

      {/* Lots Grid */}
      {filteredLots.length === 0 ? (
        <div className="py-20 text-center">
          <p className="font-editorial text-3xl text-[#1C1B19]">No matching lots found</p>
          <p className="mt-2 text-xs text-[#6E6A63]">
            Try clearing your filter or submit a bespoke sourcing request directly to our Shanxiahu
            desk.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredLots.map((lot) => (
            <LotCard key={lot.id} lot={lot} />
          ))}
        </div>
      )}
    </div>
  );
};
