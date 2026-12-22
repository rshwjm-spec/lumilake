import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { PearlLot } from '../types/content';

export interface InquiryItem {
  lotId: string;
  lotCode: string;
  title: string;
  sizeMm: string;
  moq: string;
  thumbnailUrl: string;
  desiredQty: string;
  drillingNote: string;
}

interface InquiryContextValue {
  items: InquiryItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addLot: (lot: PearlLot, customNote?: { desiredQty?: string; drillingNote?: string }) => void;
  removeLot: (lotId: string) => void;
  updateItem: (lotId: string, patch: Partial<Pick<InquiryItem, 'desiredQty' | 'drillingNote'>>) => void;
  clearBrief: () => void;
  hasLot: (lotId: string) => boolean;
}

const STORAGE_KEY = 'lumilake_inquiry_brief_v1';
const InquiryContext = createContext<InquiryContextValue | null>(null);

export const InquiryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<InquiryItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as InquiryItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addLot = useCallback(
    (lot: PearlLot, customNote?: { desiredQty?: string; drillingNote?: string }) => {
      setItems((prev) => {
        const exists = prev.find((i) => i.lotId === lot.id);
        if (exists) {
          return prev.map((i) =>
            i.lotId === lot.id
              ? {
                  ...i,
                  desiredQty: customNote?.desiredQty || i.desiredQty,
                  drillingNote: customNote?.drillingNote || i.drillingNote,
                }
              : i
          );
        }
        const firstImage = lot.media.find((m) => m.type === 'image') || lot.media[0];
        return [
          ...prev,
          {
            lotId: lot.id,
            lotCode: lot.lotCode,
            title: lot.title,
            sizeMm: lot.specs.sizeMm,
            moq: lot.specs.moq,
            thumbnailUrl: firstImage?.poster || firstImage?.url || '/media/edison-rounds.svg',
            desiredQty: customNote?.desiredQty || lot.specs.moq,
            drillingNote: customNote?.drillingNote || 'Undrilled (Default)',
          },
        ];
      });
      setIsDrawerOpen(true);
    },
    []
  );

  const removeLot = useCallback((lotId: string) => {
    setItems((prev) => prev.filter((i) => i.lotId !== lotId));
  }, []);

  const updateItem = useCallback(
    (lotId: string, patch: Partial<Pick<InquiryItem, 'desiredQty' | 'drillingNote'>>) => {
      setItems((prev) => prev.map((i) => (i.lotId === lotId ? { ...i, ...patch } : i)));
    },
    []
  );

  const clearBrief = useCallback(() => setItems([]), []);
  const hasLot = useCallback((lotId: string) => items.some((i) => i.lotId === lotId), [items]);

  return (
    <InquiryContext.Provider
      value={{
        items,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        addLot,
        removeLot,
        updateItem,
        clearBrief,
        hasLot,
      }}
    >
      {children}
    </InquiryContext.Provider>
  );
};

export function useInquiry() {
  const ctx = useContext(InquiryContext);
  if (!ctx) {
    throw new Error('useInquiry must be used inside InquiryProvider');
  }
  return ctx;
}
