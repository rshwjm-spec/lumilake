import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import brandDefault from '../content/brand.json';
import homeDefault from '../content/home.json';
import catalogDefault from '../content/catalog.json';
import pagesDefault from '../content/pages.json';
import { supabase, isSupabaseConfigured, ADMIN_EMAIL } from '../lib/supabase';
import type {
  BrandContent,
  CatalogContent,
  HomeContent,
  PagesContent,
  SiteContentBundle,
} from '../types/content';

interface ContentContextValue {
  content: SiteContentBundle;
  cloudLoaded: boolean;
  cloudSyncSource: 'cloud' | 'local-default';
  isLocalStudioAvailable: boolean;
  isDirty: boolean;
  isSaving: boolean;
  lastSavedMessage: string | null;
  user: User | null;
  isAdmin: boolean;
  authLoading: boolean;
  updateBrand: (updater: (prev: BrandContent) => BrandContent) => void;
  updateHome: (updater: (prev: HomeContent) => HomeContent) => void;
  updateCatalog: (updater: (prev: CatalogContent) => CatalogContent) => void;
  updatePages: (updater: (prev: PagesContent) => PagesContent) => void;
  replaceAllContent: (bundle: SiteContentBundle) => void;
  saveToDisk: () => Promise<{ ok: boolean; message: string }>;
  reloadFromCloud: () => Promise<void>;
  resetUnsaved: () => void;
  signOut: () => Promise<void>;
}

const initialBundle: SiteContentBundle = {
  brand: brandDefault as BrandContent,
  home: homeDefault as HomeContent,
  catalog: catalogDefault as CatalogContent,
  pages: pagesDefault as PagesContent,
};

const ContentContext = createContext<ContentContextValue | null>(null);

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [content, setContent] = useState<SiteContentBundle>(initialBundle);
  const [savedSnapshot, setSavedSnapshot] = useState<SiteContentBundle>(initialBundle);
  const [cloudLoaded, setCloudLoaded] = useState(false);
  const [cloudSyncSource, setCloudSyncSource] = useState<'cloud' | 'local-default'>('local-default');
  const [isLocalStudioAvailable, setIsLocalStudioAvailable] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedMessage, setLastSavedMessage] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const isAdmin = Boolean(user?.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase());

  // Check if local Vite Studio API is available (dev mode)
  useEffect(() => {
    let active = true;
    fetch('/api/studio/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.ok) {
          setIsLocalStudioAvailable(true);
        }
      })
      .catch(() => {
        if (active) setIsLocalStudioAvailable(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Load live content from Supabase Cloud DB
  const reloadFromCloud = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setCloudLoaded(true);
      return;
    }
    try {
      const { data, error } = await supabase
        .from('site_content')
        .select('key, data');
      if (error || !data || data.length === 0) {
        setCloudLoaded(true);
        return;
      }

      const merged: SiteContentBundle = { ...initialBundle };
      for (const row of data) {
        if (row.key === 'brand' && row.data) merged.brand = row.data as BrandContent;
        if (row.key === 'home' && row.data) merged.home = row.data as HomeContent;
        if (row.key === 'catalog' && row.data) merged.catalog = row.data as CatalogContent;
        if (row.key === 'pages' && row.data) merged.pages = row.data as PagesContent;
      }
      setContent(merged);
      setSavedSnapshot(merged);
      setCloudSyncSource('cloud');
      setIsDirty(false);
    } catch {
      // Fall back silently to bundled defaults
    } finally {
      setCloudLoaded(true);
    }
  }, []);

  useEffect(() => {
    reloadFromCloud();
  }, [reloadFromCloud]);

  // Subscribe to Supabase Auth session
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const updateBrand = useCallback((updater: (prev: BrandContent) => BrandContent) => {
    setContent((prev) => ({ ...prev, brand: updater(prev.brand) }));
    setIsDirty(true);
    setLastSavedMessage(null);
  }, []);

  const updateHome = useCallback((updater: (prev: HomeContent) => HomeContent) => {
    setContent((prev) => ({ ...prev, home: updater(prev.home) }));
    setIsDirty(true);
    setLastSavedMessage(null);
  }, []);

  const updateCatalog = useCallback((updater: (prev: CatalogContent) => CatalogContent) => {
    setContent((prev) => ({ ...prev, catalog: updater(prev.catalog) }));
    setIsDirty(true);
    setLastSavedMessage(null);
  }, []);

  const updatePages = useCallback((updater: (prev: PagesContent) => PagesContent) => {
    setContent((prev) => ({ ...prev, pages: updater(prev.pages) }));
    setIsDirty(true);
    setLastSavedMessage(null);
  }, []);

  const replaceAllContent = useCallback((bundle: SiteContentBundle) => {
    setContent(bundle);
    setIsDirty(true);
    setLastSavedMessage(null);
  }, []);

  const resetUnsaved = useCallback(() => {
    setContent(savedSnapshot);
    setIsDirty(false);
    setLastSavedMessage('已还原到上次保存的版本');
  }, [savedSnapshot]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
  }, []);

  const saveToDisk = useCallback(async () => {
    setIsSaving(true);
    const messages: string[] = [];

    try {
      let savedSomewhere = false;

      // 1. Primary: Save directly to Supabase Cloud DB when logged in as admin
      if (isSupabaseConfigured && isAdmin && user) {
        const nowIso = new Date().toISOString();
        const rows = [
          { key: 'brand', data: content.brand, updated_at: nowIso, updated_by: user.id },
          { key: 'home', data: content.home, updated_at: nowIso, updated_by: user.id },
          { key: 'catalog', data: content.catalog, updated_at: nowIso, updated_by: user.id },
          { key: 'pages', data: content.pages, updated_at: nowIso, updated_by: user.id },
        ];
        const { error } = await supabase
          .from('site_content')
          .upsert(rows, { onConflict: 'key' });

        if (error) {
          throw new Error(`云端保存失败：${error.message}`);
        }
        savedSomewhere = true;
        setCloudSyncSource('cloud');
        messages.push('已同步保存至云端（全球访客立即生效）');
      }

      // 2. Also mirror to local JSON files when running local npm run dev
      if (isLocalStudioAvailable) {
        const res = await fetch('/api/studio/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            files: {
              brand: content.brand,
              home: content.home,
              catalog: content.catalog,
              pages: content.pages,
            },
          }),
        });
        const json = (await res.json()) as { ok?: boolean; error?: string };
        if (res.ok && json.ok) {
          savedSomewhere = true;
          messages.push('已同步写入本地文件');
        }
      }

      if (!savedSomewhere) {
        return {
          ok: false,
          message: '请先登录管理员账号（rshwjm@gmail.com）后再保存到云端。',
        };
      }

      setSavedSnapshot(content);
      setIsDirty(false);
      const finalMsg = `${messages.join(' · ')}（${new Date().toLocaleTimeString()}）`;
      setLastSavedMessage(finalMsg);
      return { ok: true, message: finalMsg };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setLastSavedMessage(msg);
      return { ok: false, message: msg };
    } finally {
      setIsSaving(false);
    }
  }, [content, isAdmin, user, isLocalStudioAvailable]);

  return (
    <ContentContext.Provider
      value={{
        content,
        cloudLoaded,
        cloudSyncSource,
        isLocalStudioAvailable,
        isDirty,
        isSaving,
        lastSavedMessage,
        user,
        isAdmin,
        authLoading,
        updateBrand,
        updateHome,
        updateCatalog,
        updatePages,
        replaceAllContent,
        saveToDisk,
        reloadFromCloud,
        resetUnsaved,
        signOut,
      }}
    >
      {children}
    </ContentContext.Provider>
  );
};

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) {
    throw new Error('useContent must be used inside ContentProvider');
  }
  return ctx;
}
