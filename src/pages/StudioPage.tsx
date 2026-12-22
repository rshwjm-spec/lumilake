import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Save,
  RotateCcw,
  ExternalLink,
  Plus,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Download,
  Upload,
  CheckCircle2,
  Layers,
  Gem,
  Building2,
  FileText,
  FolderKanban,
  Cloud,
  LogOut,
  Loader2,
  KeyRound,
} from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { MediaPickerField, type MediaLibraryItem } from '../components/studio/MediaPickerField';
import { AdminAuthGate } from '../components/studio/AdminAuthGate';
import { supabase, STORAGE_BUCKET, resolveAssetUrl } from '../lib/supabase';
import type { PearlLot, SiteContentBundle } from '../types/content';

type StudioTab = 'brand' | 'home' | 'catalog' | 'pages' | 'backup';

const BUILTIN_MEDIA: MediaLibraryItem[] = [
  { url: '/media/hero-daylight.svg', name: 'hero-daylight.svg (内置占位)', type: 'image', size: 0, source: 'builtin' },
  { url: '/media/edison-rounds.svg', name: 'edison-rounds.svg (内置占位)', type: 'image', size: 0, source: 'builtin' },
  { url: '/media/baroque-keshi.svg', name: 'baroque-keshi.svg (内置占位)', type: 'image', size: 0, source: 'builtin' },
  { url: '/media/matched-strands.svg', name: 'matched-strands.svg (内置占位)', type: 'image', size: 0, source: 'builtin' },
  { url: '/media/designer-pairs.svg', name: 'designer-pairs.svg (内置占位)', type: 'image', size: 0, source: 'builtin' },
  { url: '/media/sample-kit.svg', name: 'sample-kit.svg (内置占位)', type: 'image', size: 0, source: 'builtin' },
  { url: '/media/shanxiahu-origin.svg', name: 'shanxiahu-origin.svg (内置占位)', type: 'image', size: 0, source: 'builtin' },
];

export const StudioPage: React.FC = () => {
  const {
    content,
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
    resetUnsaved,
    signOut,
  } = useContent();

  const [activeTab, setActiveTab] = useState<StudioTab>('home');
  const [selectedLotId, setSelectedLotId] = useState<string>(content.catalog.lots[0]?.id || '');
  const [mediaLibrary, setMediaLibrary] = useState<MediaLibraryItem[]>(BUILTIN_MEDIA);
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [pwBusy, setPwBusy] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const refreshMediaLibrary = useCallback(async () => {
    const combined: MediaLibraryItem[] = [];

    // 1. Load uploaded natural-light photos & videos from Supabase Cloud Storage
    try {
      const [imgRes, vidRes] = await Promise.all([
        supabase.storage.from(STORAGE_BUCKET).list('images', {
          limit: 100,
          sortBy: { column: 'created_at', order: 'desc' },
        }),
        supabase.storage.from(STORAGE_BUCKET).list('videos', {
          limit: 100,
          sortBy: { column: 'created_at', order: 'desc' },
        }),
      ]);

      for (const file of imgRes.data || []) {
        if (!file.name || file.name.startsWith('.')) continue;
        const { data } = supabase.storage
          .from(STORAGE_BUCKET)
          .getPublicUrl(`images/${file.name}`);
        combined.push({
          url: data.publicUrl,
          name: file.name,
          type: 'image',
          size: file.metadata?.size || 0,
          source: 'cloud',
        });
      }

      for (const file of vidRes.data || []) {
        if (!file.name || file.name.startsWith('.')) continue;
        const { data } = supabase.storage
          .from(STORAGE_BUCKET)
          .getPublicUrl(`videos/${file.name}`);
        combined.push({
          url: data.publicUrl,
          name: file.name,
          type: 'video',
          size: file.metadata?.size || 0,
          source: 'cloud',
        });
      }
    } catch {
      // Ignore transient network errors
    }

    // 2. Also load local media if running local dev server
    if (isLocalStudioAvailable) {
      try {
        const res = await fetch('/api/studio/media');
        if (res.ok) {
          const data = await res.json();
          if (data?.ok && Array.isArray(data.items)) {
            for (const item of data.items as MediaLibraryItem[]) {
              if (!combined.some((c) => c.url === item.url)) {
                combined.push({ ...item, source: 'local' });
              }
            }
          }
        }
      } catch {
        // Ignore
      }
    }

    // 3. Ensure built-in placeholders are available
    for (const b of BUILTIN_MEDIA) {
      if (!combined.some((c) => c.url === b.url)) {
        combined.push(b);
      }
    }

    setMediaLibrary(combined);
  }, [isLocalStudioAvailable]);

  useEffect(() => {
    refreshMediaLibrary();
  }, [refreshMediaLibrary]);

  // Require Cloud Admin login when accessing on the live web (or if not logged in locally)
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F2EFE8]">
        <div className="flex items-center gap-2.5 text-xs text-[#6E6A63]">
          <Loader2 className="h-4 w-4 animate-spin text-[#9A8465]" />
          <span>正在连接 LUMILAKE 云端工作台...</span>
        </div>
      </div>
    );
  }

  if (!isAdmin && !isLocalStudioAvailable) {
    return <AdminAuthGate />;
  }

  const handleSave = async () => {
    const result = await saveToDisk();
    setToast({ ok: result.ok, text: result.message });
    setTimeout(() => setToast(null), 5000);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setToast({ ok: false, text: '新密码至少需要 8 位字符。' });
      return;
    }
    setPwBusy(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setPwBusy(false);
    if (error) {
      setToast({ ok: false, text: `密码修改失败：${error.message}` });
    } else {
      setNewPassword('');
      setToast({ ok: true, text: '管理员登录密码已更新，下次在任何电脑登录均可使用新密码！' });
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lumilake-site-content-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as SiteContentBundle;
        if (!parsed.brand || !parsed.home || !parsed.catalog || !parsed.pages) {
          throw new Error('JSON 结构不完整');
        }
        replaceAllContent(parsed);
        setToast({ ok: true, text: '已导入配置包，请点击右上角“保存到云端”使修改生效。' });
      } catch (err) {
        setToast({
          ok: false,
          text: `导入失败：${err instanceof Error ? err.message : String(err)}`,
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const moveHomeModule = (index: number, direction: -1 | 1) => {
    updateHome((prev) => {
      const next = [...prev.modules];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, modules: next };
    });
  };

  const toggleHomeModule = (id: string) => {
    updateHome((prev) => ({
      ...prev,
      modules: prev.modules.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m)),
    }));
  };

  const selectedLot =
    content.catalog.lots.find((l) => l.id === selectedLotId) || content.catalog.lots[0];

  const updateSelectedLot = (updater: (lot: PearlLot) => PearlLot) => {
    if (!selectedLot) return;
    updateCatalog((prev) => ({
      ...prev,
      lots: prev.lots.map((l) => (l.id === selectedLot.id ? updater(l) : l)),
    }));
  };

  const createNewLot = () => {
    const id = `lot-custom-${Date.now()}`;
    const newLot: PearlLot = {
      id,
      lotCode: `LL-NEW-${String(content.catalog.lots.length + 1).padStart(2, '0')}`,
      title: '12–13mm New Shanxiahu Freshwater Allocation',
      category: 'edison',
      categoryLabel: 'Edison Rounds',
      featured: false,
      inStock: true,
      shortDescription: 'Natural-daylight verified Shanxiahu freshwater pearl lot.',
      fullDescription:
        'Describe luster, natural overtone, surface honesty, and ideal fine jewelry applications here.',
      specs: {
        sizeMm: '12.0 – 13.0 mm',
        shape: 'True Round',
        luster: 'AAAA · Mirror Reflection',
        overtone: 'Silver-White',
        surface: '95% Clean',
        nacre: 'Thick Natural Freshwater Nacre',
        origin: 'Shanxiahu, Zhuji, Zhejiang',
        drillingOptions: 'Undrilled / Half-Drilled / Full-Drilled',
        moq: '10 Pieces',
        availableQuantity: '30 Pieces Available',
        certification: 'Optional NGTC / GIA at Cost',
      },
      showPriceOverride: false,
      indicativePriceNote: 'Private FOB USD Tier — Quoted Upon Lot Brief',
      verificationNote:
        'Exact-lot natural window daylight video filmed beside a millimeter caliper prior to T/T wire.',
      media: [
        {
          type: 'image',
          url: '/media/edison-rounds.svg',
          alt: 'New Shanxiahu pearl lot in natural daylight',
          caption: 'Natural daylight verification',
        },
      ],
    };
    updateCatalog((prev) => ({ ...prev, lots: [newLot, ...prev.lots] }));
    setSelectedLotId(id);
  };

  const duplicateSelectedLot = () => {
    if (!selectedLot) return;
    const id = `lot-copy-${Date.now()}`;
    const copy: PearlLot = {
      ...JSON.parse(JSON.stringify(selectedLot)),
      id,
      lotCode: `${selectedLot.lotCode}-COPY`,
      title: `${selectedLot.title} (Copy)`,
    };
    updateCatalog((prev) => ({ ...prev, lots: [copy, ...prev.lots] }));
    setSelectedLotId(id);
  };

  const deleteSelectedLot = () => {
    if (!selectedLot || content.catalog.lots.length <= 1) return;
    const remaining = content.catalog.lots.filter((l) => l.id !== selectedLot.id);
    updateCatalog((prev) => ({ ...prev, lots: remaining }));
    setSelectedLotId(remaining[0]?.id || '');
  };

  const tabs: Array<{ id: StudioTab; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: '首页模块与排版', icon: <Layers className="h-4 w-4" /> },
    { id: 'catalog', label: '珍珠批次与媒体库', icon: <Gem className="h-4 w-4" /> },
    { id: 'brand', label: '品牌名与联系方式', icon: <Building2 className="h-4 w-4" /> },
    { id: 'pages', label: '分级 / 条款 / 源头页', icon: <FileText className="h-4 w-4" /> },
    { id: 'backup', label: '云端媒体 / 密码 / 备份', icon: <FolderKanban className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F2EFE8] text-[#1C1B19]">
      {/* Sticky Top Action Bar */}
      <div className="sticky top-0 z-30 border-b border-[#DDD6C8] bg-[#1C1B19] text-[#F7F5F0]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3.5 lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-editorial text-xl tracking-[0.2em] text-[#F7F5F0]">
              {content.brand.name} STUDIO
            </span>
            {isAdmin ? (
              <span className="inline-flex items-center gap-1.5 rounded bg-emerald-500/20 px-2.5 py-0.5 text-[11px] text-emerald-200">
                <Cloud className="h-3.5 w-3.5" />
                <span>云端实时同步 ({user?.email})</span>
              </span>
            ) : (
              <span className="rounded bg-[#9A8465]/25 px-2.5 py-0.5 text-[11px] text-[#EBE6DC]">
                本地编辑模式
              </span>
            )}
            {isDirty && (
              <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[11px] text-amber-200">
                有未保存修改
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 border border-[#6E6A63] px-3 py-1.5 text-xs text-[#EBE6DC] transition hover:border-[#F7F5F0]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>打开前台预览</span>
            </Link>
            <button
              type="button"
              onClick={resetUnsaved}
              disabled={!isDirty}
              className="inline-flex items-center gap-1.5 border border-[#6E6A63] px-3 py-1.5 text-xs text-[#EBE6DC] transition hover:border-[#F7F5F0] disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>撤销</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 bg-[#9A8465] px-4 py-1.5 text-xs font-medium text-[#F7F5F0] transition hover:bg-[#7B674B] disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{isSaving ? '保存中...' : isAdmin ? '保存到云端（立即生效）' : '保存到本地'}</span>
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={signOut}
                className="inline-flex items-center gap-1 border border-[#6E6A63] px-2.5 py-1.5 text-xs text-[#C7C1B5] hover:border-[#F7F5F0] hover:text-[#F7F5F0]"
                title="退出云端管理员登录"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Status Notice / Toast */}
      <div className="mx-auto max-w-7xl px-5 pt-5 lg:px-8">
        {(toast || lastSavedMessage) && (
          <div
            className={`mb-4 flex items-center gap-2 border px-4 py-3 text-xs ${
              toast && !toast.ok
                ? 'border-red-300 bg-red-50 text-red-800'
                : 'border-emerald-300 bg-emerald-50 text-emerald-900'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{toast?.text || lastSavedMessage}</span>
          </div>
        )}
      </div>

      {/* Main Studio Shell */}
      <div className="mx-auto grid max-w-7xl gap-6 px-5 pb-20 pt-2 lg:grid-cols-12 lg:px-8">
        {/* Left Navigation Sidebar */}
        <aside className="lg:col-span-3">
          <div className="sticky top-20 space-y-1.5 border border-[#DDD6C8] bg-[#FAF8F4] p-3">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-xs font-medium transition ${
                  activeTab === t.id
                    ? 'bg-[#1C1B19] text-[#F7F5F0]'
                    : 'text-[#57534D] hover:bg-[#EBE6DC] hover:text-[#1C1B19]'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}

            <div className="mt-4 border-t border-[#EBE6DC] px-2 pt-3 text-[11px] leading-relaxed text-[#6E6A63]">
              <p className="font-medium text-[#1C1B19]">云端同步说明</p>
              <p className="mt-1">
                在办公室、家里或手机打开本页修改后，点击顶部「保存到云端」，所有文字、自然光图片与视频 1 秒同步到全球官网，无需重新部署。
              </p>
            </div>
          </div>
        </aside>

        {/* Right Workspace */}
        <main className="space-y-6 lg:col-span-9">
          {/* TAB 1: HOME MODULES & COPY */}
          {activeTab === 'home' && (
            <>
              <section className="border border-[#DDD6C8] bg-[#FAF8F4] p-6">
                <h2 className="font-editorial text-2xl text-[#1C1B19]">首页模块开关与顺序编排</h2>
                <p className="mt-1 text-xs text-[#6E6A63]">
                  点击上下箭头即可调整首页模块的展示顺序，点击眼睛图标可随时隐藏/显示任意模块。
                </p>

                <div className="mt-4 divide-y divide-[#EBE6DC] border border-[#DDD6C8]">
                  {content.home.modules.map((mod, idx) => (
                    <div
                      key={mod.id}
                      className="flex items-center justify-between gap-3 bg-[#F7F5F0] px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 text-xs font-mono text-[#9A8465]">0{idx + 1}</span>
                        <div>
                          <p
                            className={`text-xs font-medium ${
                              mod.enabled ? 'text-[#1C1B19]' : 'text-[#8A847A] line-through'
                            }`}
                          >
                            {mod.labelZh}
                          </p>
                          <p className="text-[10px] text-[#8A847A]">模块 ID: {mod.type}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveHomeModule(idx, -1)}
                          disabled={idx === 0}
                          className="border border-[#DDD6C8] bg-[#FAF8F4] p-1.5 text-[#3A3732] hover:border-[#1C1B19] disabled:opacity-30"
                          title="上移"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveHomeModule(idx, 1)}
                          disabled={idx === content.home.modules.length - 1}
                          className="border border-[#DDD6C8] bg-[#FAF8F4] p-1.5 text-[#3A3732] hover:border-[#1C1B19] disabled:opacity-30"
                          title="下移"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleHomeModule(mod.id)}
                          className={`inline-flex items-center gap-1 border px-2.5 py-1.5 text-[11px] ${
                            mod.enabled
                              ? 'border-[#9A8465] bg-[#EBE6DC] text-[#1C1B19]'
                              : 'border-[#DDD6C8] bg-[#FAF8F4] text-[#8A847A]'
                          }`}
                        >
                          {mod.enabled ? (
                            <>
                              <Eye className="h-3.5 w-3.5" /> 显示中
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-3.5 w-3.5" /> 已隐藏
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Hero Section Editor */}
              <section className="space-y-4 border border-[#DDD6C8] bg-[#FAF8F4] p-6">
                <h2 className="font-editorial text-2xl text-[#1C1B19]">
                  首屏模块（支持自然光大图或循环实拍视频）
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[#6E6A63]">顶部小字眉标（英文）</label>
                    <input
                      type="text"
                      value={content.home.hero.eyebrow}
                      onChange={(e) =>
                        updateHome((p) => ({ ...p, hero: { ...p.hero, eyebrow: e.target.value } }))
                      }
                      className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[#6E6A63]">主标题 Headline（英文）</label>
                    <input
                      type="text"
                      value={content.home.hero.headline}
                      onChange={(e) =>
                        updateHome((p) => ({ ...p, hero: { ...p.hero, headline: e.target.value } }))
                      }
                      className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[#6E6A63]">副标题说明（英文）</label>
                    <textarea
                      rows={3}
                      value={content.home.hero.subheadline}
                      onChange={(e) =>
                        updateHome((p) => ({
                          ...p,
                          hero: { ...p.hero, subheadline: e.target.value },
                        }))
                      }
                      className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6E6A63]">主按钮文字</label>
                    <input
                      type="text"
                      value={content.home.hero.primaryCtaLabel}
                      onChange={(e) =>
                        updateHome((p) => ({
                          ...p,
                          hero: { ...p.hero, primaryCtaLabel: e.target.value },
                        }))
                      }
                      className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6E6A63]">次按钮文字</label>
                    <input
                      type="text"
                      value={content.home.hero.secondaryCtaLabel}
                      onChange={(e) =>
                        updateHome((p) => ({
                          ...p,
                          hero: { ...p.hero, secondaryCtaLabel: e.target.value },
                        }))
                      }
                      className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[#6E6A63]">自然光实拍声明条</label>
                    <input
                      type="text"
                      value={content.home.hero.daylightNote}
                      onChange={(e) =>
                        updateHome((p) => ({
                          ...p,
                          hero: { ...p.hero, daylightNote: e.target.value },
                        }))
                      }
                      className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <MediaPickerField
                  label="首屏主视觉素材（推荐 16:9 自然光实拍视频 MP4 或高清图）"
                  value={content.home.hero.media}
                  onChange={(media) => updateHome((p) => ({ ...p, hero: { ...p.hero, media } }))}
                  isLocalStudioAvailable={isLocalStudioAvailable}
                  isCloudAdmin={isAdmin}
                  mediaLibrary={mediaLibrary}
                  onRefreshLibrary={refreshMediaLibrary}
                />
              </section>

              {/* Collections Cards Editor */}
              <section className="space-y-4 border border-[#DDD6C8] bg-[#FAF8F4] p-6">
                <h2 className="font-editorial text-2xl text-[#1C1B19]">首页核心品系橱窗（4 大品类）</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs text-[#6E6A63]">板块标题</label>
                    <input
                      type="text"
                      value={content.home.collections.title}
                      onChange={(e) =>
                        updateHome((p) => ({
                          ...p,
                          collections: { ...p.collections, title: e.target.value },
                        }))
                      }
                      className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6E6A63]">板块简介</label>
                    <input
                      type="text"
                      value={content.home.collections.subtitle}
                      onChange={(e) =>
                        updateHome((p) => ({
                          ...p,
                          collections: { ...p.collections, subtitle: e.target.value },
                        }))
                      }
                      className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  {content.home.collections.items.map((col, idx) => (
                    <div key={col.id} className="space-y-3 border border-[#DDD6C8] bg-[#F7F5F0] p-4">
                      <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                          <label className="block text-[11px] text-[#6E6A63]">品系标题</label>
                          <input
                            type="text"
                            value={col.title}
                            onChange={(e) =>
                              updateHome((p) => ({
                                ...p,
                                collections: {
                                  ...p.collections,
                                  items: p.collections.items.map((it, i) =>
                                    i === idx ? { ...it, title: e.target.value } : it
                                  ),
                                },
                              }))
                            }
                            className="mt-1 w-full border border-[#DDD6C8] bg-[#FAF8F4] px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#6E6A63]">尺寸范围</label>
                          <input
                            type="text"
                            value={col.sizeRange}
                            onChange={(e) =>
                              updateHome((p) => ({
                                ...p,
                                collections: {
                                  ...p.collections,
                                  items: p.collections.items.map((it, i) =>
                                    i === idx ? { ...it, sizeRange: e.target.value } : it
                                  ),
                                },
                              }))
                            }
                            className="mt-1 w-full border border-[#DDD6C8] bg-[#FAF8F4] px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#6E6A63]">简短卖点</label>
                          <input
                            type="text"
                            value={col.subtitle}
                            onChange={(e) =>
                              updateHome((p) => ({
                                ...p,
                                collections: {
                                  ...p.collections,
                                  items: p.collections.items.map((it, i) =>
                                    i === idx ? { ...it, subtitle: e.target.value } : it
                                  ),
                                },
                              }))
                            }
                            className="mt-1 w-full border border-[#DDD6C8] bg-[#FAF8F4] px-2.5 py-1.5 text-xs"
                          />
                        </div>
                      </div>
                      <MediaPickerField
                        label={`品系封面图/视频 — ${col.title}`}
                        value={col.media}
                        onChange={(media) =>
                          updateHome((p) => ({
                            ...p,
                            collections: {
                              ...p.collections,
                              items: p.collections.items.map((it, i) =>
                                i === idx ? { ...it, media } : it
                              ),
                            },
                          }))
                        }
                        isLocalStudioAvailable={isLocalStudioAvailable}
                        isCloudAdmin={isAdmin}
                        mediaLibrary={mediaLibrary}
                        onRefreshLibrary={refreshMediaLibrary}
                        showCaptionField={false}
                      />
                    </div>
                  ))}
                </div>
              </section>

              {/* Daylight Standard + Sample Kit Banner */}
              <section className="space-y-4 border border-[#DDD6C8] bg-[#FAF8F4] p-6">
                <h2 className="font-editorial text-2xl text-[#1C1B19]">自然光承诺专区 & 样品盒专区</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs text-[#6E6A63]">自然光专区标题</label>
                    <input
                      type="text"
                      value={content.home.daylightStandard.title}
                      onChange={(e) =>
                        updateHome((p) => ({
                          ...p,
                          daylightStandard: { ...p.daylightStandard, title: e.target.value },
                        }))
                      }
                      className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6E6A63]">核心金句（斜体引用）</label>
                    <input
                      type="text"
                      value={content.home.daylightStandard.lead}
                      onChange={(e) =>
                        updateHome((p) => ({
                          ...p,
                          daylightStandard: { ...p.daylightStandard, lead: e.target.value },
                        }))
                      }
                      className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <MediaPickerField
                  label="自然光专区 · 主图或实拍视频"
                  value={content.home.daylightStandard.primaryMedia}
                  onChange={(primaryMedia) =>
                    updateHome((p) => ({
                      ...p,
                      daylightStandard: { ...p.daylightStandard, primaryMedia },
                    }))
                  }
                  isLocalStudioAvailable={isLocalStudioAvailable}
                  isCloudAdmin={isAdmin}
                  mediaLibrary={mediaLibrary}
                  onRefreshLibrary={refreshMediaLibrary}
                />

                <MediaPickerField
                  label="自然光专区 · 细节副图/微距视频"
                  value={content.home.daylightStandard.secondaryMedia}
                  onChange={(secondaryMedia) =>
                    updateHome((p) => ({
                      ...p,
                      daylightStandard: { ...p.daylightStandard, secondaryMedia },
                    }))
                  }
                  isLocalStudioAvailable={isLocalStudioAvailable}
                  isCloudAdmin={isAdmin}
                  mediaLibrary={mediaLibrary}
                  onRefreshLibrary={refreshMediaLibrary}
                />

                <div className="border-t border-[#DDD6C8] pt-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs text-[#6E6A63]">付费样品参考盒标题</label>
                      <input
                        type="text"
                        value={content.home.sampleKitBanner.title}
                        onChange={(e) =>
                          updateHome((p) => ({
                            ...p,
                            sampleKitBanner: { ...p.sampleKitBanner, title: e.target.value },
                          }))
                        }
                        className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#6E6A63]">样品盒按钮文字</label>
                      <input
                        type="text"
                        value={content.home.sampleKitBanner.ctaLabel}
                        onChange={(e) =>
                          updateHome((p) => ({
                            ...p,
                            sampleKitBanner: { ...p.sampleKitBanner, ctaLabel: e.target.value },
                          }))
                        }
                        className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-[#6E6A63]">样品盒说明文案</label>
                      <textarea
                        rows={2}
                        value={content.home.sampleKitBanner.description}
                        onChange={(e) =>
                          updateHome((p) => ({
                            ...p,
                            sampleKitBanner: {
                              ...p.sampleKitBanner,
                              description: e.target.value,
                            },
                          }))
                        }
                        className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                  <div className="mt-3">
                    <MediaPickerField
                      label="付费样品参考盒实拍图/视频"
                      value={content.home.sampleKitBanner.media}
                      onChange={(media) =>
                        updateHome((p) => ({
                          ...p,
                          sampleKitBanner: { ...p.sampleKitBanner, media },
                        }))
                      }
                      isLocalStudioAvailable={isLocalStudioAvailable}
                      isCloudAdmin={isAdmin}
                      mediaLibrary={mediaLibrary}
                      onRefreshLibrary={refreshMediaLibrary}
                      showCaptionField={false}
                    />
                  </div>
                </div>
              </section>
            </>
          )}

          {/* TAB 2: CATALOG & LOTS MANAGER */}
          {activeTab === 'catalog' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-3 border border-[#DDD6C8] bg-[#FAF8F4] p-4 lg:col-span-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-editorial text-xl text-[#1C1B19]">
                    珍珠批次列表 ({content.catalog.lots.length})
                  </h2>
                  <button
                    type="button"
                    onClick={createNewLot}
                    className="inline-flex items-center gap-1 bg-[#1C1B19] px-2.5 py-1.5 text-[11px] text-[#F7F5F0] hover:bg-[#3A3732]"
                  >
                    <Plus className="h-3.5 w-3.5" /> 新增批次
                  </button>
                </div>

                <div className="space-y-2">
                  {content.catalog.lots.map((lot) => (
                    <button
                      key={lot.id}
                      type="button"
                      onClick={() => setSelectedLotId(lot.id)}
                      className={`w-full border p-3 text-left transition ${
                        selectedLot?.id === lot.id
                          ? 'border-[#1C1B19] bg-[#EBE6DC]'
                          : 'border-[#DDD6C8] bg-[#F7F5F0] hover:border-[#9A8465]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] tracking-[0.14em] uppercase text-[#9A8465]">
                        <span>{lot.lotCode}</span>
                        <span>{lot.media.length} 个素材</span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs font-medium text-[#1C1B19]">
                        {lot.title}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {selectedLot && (
                <div className="space-y-5 border border-[#DDD6C8] bg-[#FAF8F4] p-6 lg:col-span-8">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EBE6DC] pb-4">
                    <div>
                      <span className="text-[10px] tracking-[0.18em] uppercase text-[#9A8465]">
                        正在编辑批次
                      </span>
                      <h3 className="font-editorial text-2xl text-[#1C1B19]">
                        {selectedLot.lotCode}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={duplicateSelectedLot}
                        className="inline-flex items-center gap-1 border border-[#DDD6C8] px-3 py-1.5 text-[11px] text-[#1C1B19] hover:border-[#1C1B19]"
                      >
                        <Copy className="h-3.5 w-3.5" /> 复制批次
                      </button>
                      <button
                        type="button"
                        onClick={deleteSelectedLot}
                        disabled={content.catalog.lots.length <= 1}
                        className="inline-flex items-center gap-1 border border-red-200 px-3 py-1.5 text-[11px] text-red-700 hover:bg-red-50 disabled:opacity-40"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> 删除
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] text-[#6E6A63]">批次编号 (Lot Code)</label>
                      <input
                        type="text"
                        value={selectedLot.lotCode}
                        onChange={(e) =>
                          updateSelectedLot((l) => ({ ...l, lotCode: e.target.value }))
                        }
                        className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#6E6A63]">所属品类</label>
                      <select
                        value={selectedLot.category}
                        onChange={(e) => {
                          const catKey = e.target.value as PearlLot['category'];
                          const found = content.catalog.categories.find((c) => c.key === catKey);
                          updateSelectedLot((l) => ({
                            ...l,
                            category: catKey,
                            categoryLabel: found?.label || catKey,
                            isSampleKit: catKey === 'sample-kit',
                          }));
                        }}
                        className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-1.5 text-xs"
                      >
                        <option value="edison">Edison Rounds（爱迪生正圆）</option>
                        <option value="baroque">Metallic Baroque & Keshi（巴洛克/凯西）</option>
                        <option value="strands">Matched Strands（匹配裸链）</option>
                        <option value="pairs">Designer Pairs（配对耳钉珠）</option>
                        <option value="sample-kit">Grading Sample Kit（样品参考盒）</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] text-[#6E6A63]">批次英文标题</label>
                      <input
                        type="text"
                        value={selectedLot.title}
                        onChange={(e) =>
                          updateSelectedLot((l) => ({ ...l, title: e.target.value }))
                        }
                        className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] text-[#6E6A63]">卡片简介（英文）</label>
                      <textarea
                        rows={2}
                        value={selectedLot.shortDescription}
                        onChange={(e) =>
                          updateSelectedLot((l) => ({ ...l, shortDescription: e.target.value }))
                        }
                        className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] text-[#6E6A63]">详情页深度描述（英文）</label>
                      <textarea
                        rows={3}
                        value={selectedLot.fullDescription}
                        onChange={(e) =>
                          updateSelectedLot((l) => ({ ...l, fullDescription: e.target.value }))
                        }
                        className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div className="flex flex-wrap gap-5 sm:col-span-2">
                      <label className="flex cursor-pointer items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={selectedLot.featured}
                          onChange={(e) =>
                            updateSelectedLot((l) => ({ ...l, featured: e.target.checked }))
                          }
                          className="accent-[#1C1B19]"
                        />
                        <span>展示在首页精选区</span>
                      </label>
                      <label className="flex cursor-pointer items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={selectedLot.inStock}
                          onChange={(e) =>
                            updateSelectedLot((l) => ({ ...l, inStock: e.target.checked }))
                          }
                          className="accent-[#1C1B19]"
                        />
                        <span>当前有货可预约</span>
                      </label>
                    </div>
                  </div>

                  <div className="border-t border-[#EBE6DC] pt-4">
                    <h4 className="text-xs font-medium text-[#7B674B]">珍珠专业分级参数（英文）</h4>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {(
                        [
                          ['sizeMm', '尺寸范围 (Size mm)'],
                          ['shape', '形状 (Shape)'],
                          ['luster', '珠光等级 (Luster)'],
                          ['overtone', '伴彩/体色 (Overtone)'],
                          ['surface', '表皮洁净度 (Surface)'],
                          ['nacre', '珠层说明 (Nacre)'],
                          ['drillingOptions', '孔道选项 (Drilling)'],
                          ['moq', '起订量 (MOQ)'],
                          ['availableQuantity', '当前可供量'],
                          ['certification', '第三方证书说明'],
                        ] as const
                      ).map(([field, label]) => (
                        <div key={field}>
                          <label className="block text-[11px] text-[#6E6A63]">{label}</label>
                          <input
                            type="text"
                            value={selectedLot.specs[field]}
                            onChange={(e) =>
                              updateSelectedLot((l) => ({
                                ...l,
                                specs: { ...l.specs, [field]: e.target.value },
                              }))
                            }
                            className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-2.5 py-1.5 text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-[#EBE6DC] pt-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-medium text-[#7B674B]">
                        批次图库与自然光实拍视频（图文视频混排，第一条为主封面）
                      </h4>
                      <button
                        type="button"
                        onClick={() =>
                          updateSelectedLot((l) => ({
                            ...l,
                            media: [
                              ...l.media,
                              {
                                type: 'image',
                                url: '/media/edison-rounds.svg',
                                alt: `${l.title} natural daylight view`,
                                caption: 'Natural daylight verification',
                              },
                            ],
                          }))
                        }
                        className="inline-flex items-center gap-1 border border-[#1C1B19] px-2.5 py-1 text-[11px] text-[#1C1B19] hover:bg-[#1C1B19] hover:text-[#F7F5F0]"
                      >
                        <Plus className="h-3.5 w-3.5" /> 添加图片/视频位
                      </button>
                    </div>

                    <div className="mt-3 space-y-3">
                      {selectedLot.media.map((m, idx) => (
                        <div key={idx} className="relative">
                          {selectedLot.media.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateSelectedLot((l) => ({
                                  ...l,
                                  media: l.media.filter((_, i) => i !== idx),
                                }))
                              }
                              className="absolute right-3 top-3 z-10 text-[11px] text-red-700 hover:underline"
                            >
                              移除此素材
                            </button>
                          )}
                          <MediaPickerField
                            label={`素材 #${idx + 1}${idx === 0 ? '（主展示封面）' : ''}`}
                            value={m}
                            onChange={(nextMedia) =>
                              updateSelectedLot((l) => ({
                                ...l,
                                media: l.media.map((item, i) => (i === idx ? nextMedia : item)),
                              }))
                            }
                            isLocalStudioAvailable={isLocalStudioAvailable}
                            isCloudAdmin={isAdmin}
                            mediaLibrary={mediaLibrary}
                            onRefreshLibrary={refreshMediaLibrary}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: BRAND & CONTACT */}
          {activeTab === 'brand' && (
            <section className="space-y-5 border border-[#DDD6C8] bg-[#FAF8F4] p-6">
              <h2 className="font-editorial text-2xl text-[#1C1B19]">品牌基础信息与批发联系方式</h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-[#6E6A63]">品牌名称（全站自动同步）</label>
                  <input
                    type="text"
                    value={content.brand.name}
                    onChange={(e) => updateBrand((b) => ({ ...b, name: e.target.value }))}
                    className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E6A63]">原产地副标（导航栏品牌下方）</label>
                  <input
                    type="text"
                    value={content.brand.originLabel}
                    onChange={(e) => updateBrand((b) => ({ ...b, originLabel: e.target.value }))}
                    className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                    <input
                      type="checkbox"
                      checked={content.brand.showAnnouncementBar}
                      onChange={(e) =>
                        updateBrand((b) => ({ ...b, showAnnouncementBar: e.target.checked }))
                      }
                      className="accent-[#1C1B19]"
                    />
                    <span>显示顶部黑色通告栏</span>
                  </label>
                  <input
                    type="text"
                    value={content.brand.announcementBar}
                    onChange={(e) =>
                      updateBrand((b) => ({ ...b, announcementBar: e.target.value }))
                    }
                    className="mt-2 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                  />
                </div>

                <div className="sm:col-span-2 border-t border-[#EBE6DC] pt-4">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                    <input
                      type="checkbox"
                      checked={content.brand.hideAllPrices}
                      onChange={(e) =>
                        updateBrand((b) => ({ ...b, hideAllPrices: e.target.checked }))
                      }
                      className="accent-[#1C1B19]"
                    />
                    <span>全局隐藏所有批发价格（推荐：高端 B2B 询盘报价模式）</span>
                  </label>
                  <input
                    type="text"
                    value={content.brand.priceHiddenLabel}
                    onChange={(e) =>
                      updateBrand((b) => ({ ...b, priceHiddenLabel: e.target.value }))
                    }
                    placeholder="Price on Request — Trade Quote Only"
                    className="mt-2 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#6E6A63]">商务邮箱 (Email)</label>
                  <input
                    type="text"
                    value={content.brand.contact.email}
                    onChange={(e) =>
                      updateBrand((b) => ({
                        ...b,
                        contact: { ...b.contact, email: e.target.value },
                      }))
                    }
                    className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E6A63]">
                    WhatsApp 纯数字号码（含国家码，如 8613800000000）
                  </label>
                  <input
                    type="text"
                    value={content.brand.contact.whatsappNumber}
                    onChange={(e) =>
                      updateBrand((b) => ({
                        ...b,
                        contact: { ...b.contact, whatsappNumber: e.target.value },
                      }))
                    }
                    className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E6A63]">WhatsApp 页面展示格式</label>
                  <input
                    type="text"
                    value={content.brand.contact.whatsappDisplay}
                    onChange={(e) =>
                      updateBrand((b) => ({
                        ...b,
                        contact: { ...b.contact, whatsappDisplay: e.target.value },
                      }))
                    }
                    className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E6A63]">微信号 (WeChat ID)</label>
                  <input
                    type="text"
                    value={content.brand.contact.wechatId}
                    onChange={(e) =>
                      updateBrand((b) => ({
                        ...b,
                        contact: { ...b.contact, wechatId: e.target.value },
                      }))
                    }
                    className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#6E6A63]">山下湖工作室/分拣处地址（英文）</label>
                  <input
                    type="text"
                    value={content.brand.contact.address}
                    onChange={(e) =>
                      updateBrand((b) => ({
                        ...b,
                        contact: { ...b.contact, address: e.target.value },
                      }))
                    }
                    className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E6A63]">工作时间</label>
                  <input
                    type="text"
                    value={content.brand.contact.businessHours}
                    onChange={(e) =>
                      updateBrand((b) => ({
                        ...b,
                        contact: { ...b.contact, businessHours: e.target.value },
                      }))
                    }
                    className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E6A63]">银行转账币种说明</label>
                  <input
                    type="text"
                    value={content.brand.bankWireSummary.currencies}
                    onChange={(e) =>
                      updateBrand((b) => ({
                        ...b,
                        bankWireSummary: { ...b.bankWireSummary, currencies: e.target.value },
                      }))
                    }
                    className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </section>
          )}

          {/* TAB 4: SPECIALTY PAGES */}
          {activeTab === 'pages' && (
            <div className="space-y-6">
              <section className="space-y-4 border border-[#DDD6C8] bg-[#FAF8F4] p-6">
                <h2 className="font-editorial text-2xl text-[#1C1B19]">山下湖源头故事页（Origin）</h2>
                <div>
                  <label className="block text-xs text-[#6E6A63]">主标题</label>
                  <input
                    type="text"
                    value={content.pages.origin.title}
                    onChange={(e) =>
                      updatePages((p) => ({ ...p, origin: { ...p.origin, title: e.target.value } }))
                    }
                    className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E6A63]">导语说明</label>
                  <textarea
                    rows={2}
                    value={content.pages.origin.subtitle}
                    onChange={(e) =>
                      updatePages((p) => ({
                        ...p,
                        origin: { ...p.origin, subtitle: e.target.value },
                      }))
                    }
                    className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                  />
                </div>
                <MediaPickerField
                  label="源头页横幅大图/实拍视频"
                  value={content.pages.origin.heroMedia}
                  onChange={(heroMedia) =>
                    updatePages((p) => ({ ...p, origin: { ...p.origin, heroMedia } }))
                  }
                  isLocalStudioAvailable={isLocalStudioAvailable}
                  isCloudAdmin={isAdmin}
                  mediaLibrary={mediaLibrary}
                  onRefreshLibrary={refreshMediaLibrary}
                />
              </section>

              <section className="space-y-4 border border-[#DDD6C8] bg-[#FAF8F4] p-6">
                <h2 className="font-editorial text-2xl text-[#1C1B19]">
                  银行转账与免退货贸易条款页（Trade Terms）
                </h2>
                <div>
                  <label className="block text-xs text-[#6E6A63]">顶部黑底核心声明</label>
                  <textarea
                    rows={2}
                    value={content.pages.terms.bannerHighlight}
                    onChange={(e) =>
                      updatePages((p) => ({
                        ...p,
                        terms: { ...p.terms, bannerHighlight: e.target.value },
                      }))
                    }
                    className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                  />
                </div>

                <div className="space-y-4">
                  {content.pages.terms.sections.map((sec, idx) => (
                    <div key={sec.id} className="space-y-2 border border-[#DDD6C8] bg-[#F7F5F0] p-4">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-[11px] text-[#6E6A63]">
                            条款 {sec.number} 标题
                          </label>
                          <input
                            type="text"
                            value={sec.title}
                            onChange={(e) =>
                              updatePages((p) => ({
                                ...p,
                                terms: {
                                  ...p.terms,
                                  sections: p.terms.sections.map((s, i) =>
                                    i === idx ? { ...s, title: e.target.value } : s
                                  ),
                                },
                              }))
                            }
                            className="mt-1 w-full border border-[#DDD6C8] bg-[#FAF8F4] px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#6E6A63]">条款要点摘要</label>
                          <input
                            type="text"
                            value={sec.summary}
                            onChange={(e) =>
                              updatePages((p) => ({
                                ...p,
                                terms: {
                                  ...p.terms,
                                  sections: p.terms.sections.map((s, i) =>
                                    i === idx ? { ...s, summary: e.target.value } : s
                                  ),
                                },
                              }))
                            }
                            className="mt-1 w-full border border-[#DDD6C8] bg-[#FAF8F4] px-2.5 py-1.5 text-xs"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#6E6A63]">
                          正文段落（每段用空行分隔）
                        </label>
                        <textarea
                          rows={3}
                          value={sec.paragraphs.join('\n\n')}
                          onChange={(e) =>
                            updatePages((p) => ({
                              ...p,
                              terms: {
                                ...p.terms,
                                sections: p.terms.sections.map((s, i) =>
                                  i === idx
                                    ? {
                                        ...s,
                                        paragraphs: e.target.value
                                          .split(/\n\s*\n/)
                                          .map((x) => x.trim())
                                          .filter(Boolean),
                                      }
                                    : s
                                ),
                              },
                            }))
                          }
                          className="mt-1 w-full border border-[#DDD6C8] bg-[#FAF8F4] px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-4 border border-[#DDD6C8] bg-[#FAF8F4] p-6">
                <h2 className="font-editorial text-2xl text-[#1C1B19]">自然光分级标准页（Grading）</h2>
                {content.pages.grading.tiers.map((tier, idx) => (
                  <div key={tier.code} className="space-y-3 border border-[#DDD6C8] bg-[#F7F5F0] p-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] text-[#6E6A63]">等级代号</label>
                        <input
                          type="text"
                          value={tier.code}
                          onChange={(e) =>
                            updatePages((p) => ({
                              ...p,
                              grading: {
                                ...p.grading,
                                tiers: p.grading.tiers.map((t, i) =>
                                  i === idx ? { ...t, code: e.target.value } : t
                                ),
                              },
                            }))
                          }
                          className="mt-1 w-full border border-[#DDD6C8] bg-[#FAF8F4] px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#6E6A63]">等级名称</label>
                        <input
                          type="text"
                          value={tier.name}
                          onChange={(e) =>
                            updatePages((p) => ({
                              ...p,
                              grading: {
                                ...p.grading,
                                tiers: p.grading.tiers.map((t, i) =>
                                  i === idx ? { ...t, name: e.target.value } : t
                                ),
                              },
                            }))
                          }
                          className="mt-1 w-full border border-[#DDD6C8] bg-[#FAF8F4] px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    </div>
                    <MediaPickerField
                      label={`${tier.code} 分级参考实拍图/视频`}
                      value={tier.media}
                      onChange={(media) =>
                        updatePages((p) => ({
                          ...p,
                          grading: {
                            ...p.grading,
                            tiers: p.grading.tiers.map((t, i) =>
                              i === idx ? { ...t, media } : t
                            ),
                          },
                        }))
                      }
                      isLocalStudioAvailable={isLocalStudioAvailable}
                      isCloudAdmin={isAdmin}
                      mediaLibrary={mediaLibrary}
                      onRefreshLibrary={refreshMediaLibrary}
                      showCaptionField={false}
                    />
                  </div>
                ))}
              </section>
            </div>
          )}

          {/* TAB 5: CLOUD MEDIA, PASSWORD & BACKUP */}
          {activeTab === 'backup' && (
            <div className="space-y-6">
              {isAdmin && (
                <section className="border border-[#DDD6C8] bg-[#FAF8F4] p-6">
                  <h2 className="font-editorial text-2xl text-[#1C1B19]">修改管理员登录密码</h2>
                  <p className="mt-1 text-xs text-[#6E6A63]">
                    当前已登录云端管理员账号：<strong>{user?.email}</strong>
                  </p>
                  <form onSubmit={handleChangePassword} className="mt-4 flex flex-wrap gap-3">
                    <input
                      type="password"
                      minLength={8}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="输入新密码（至少 8 位）"
                      className="w-64 border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      disabled={pwBusy}
                      className="inline-flex items-center gap-1.5 bg-[#1C1B19] px-4 py-2 text-xs text-[#F7F5F0] hover:bg-[#3A3732] disabled:opacity-50"
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      <span>{pwBusy ? '更新中...' : '更新密码'}</span>
                    </button>
                  </form>
                </section>
              )}

              <section className="border border-[#DDD6C8] bg-[#FAF8F4] p-6">
                <h2 className="font-editorial text-2xl text-[#1C1B19]">全站配置 JSON 导出与恢复</h2>
                <p className="mt-1 text-xs text-[#6E6A63]">
                  你可以随时将全站所有文字、模块排布和图片视频映射导出为本地 JSON 备份，或随时导入恢复。
                </p>

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-2 bg-[#1C1B19] px-4 py-2.5 text-xs text-[#F7F5F0] hover:bg-[#3A3732]"
                  >
                    <Download className="h-4 w-4" />
                    <span>导出全站配置 JSON 备份</span>
                  </button>

                  <input
                    ref={importInputRef}
                    type="file"
                    accept="application/json"
                    onChange={handleImportJson}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => importInputRef.current?.click()}
                    className="inline-flex items-center gap-2 border border-[#1C1B19] px-4 py-2.5 text-xs text-[#1C1B19] hover:bg-[#EBE6DC]"
                  >
                    <Upload className="h-4 w-4" />
                    <span>导入 JSON 备份恢复</span>
                  </button>
                </div>
              </section>

              <section className="border border-[#DDD6C8] bg-[#FAF8F4] p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-editorial text-2xl text-[#1C1B19]">
                      云端 & 内置媒体素材库（共 {mediaLibrary.length} 个）
                    </h2>
                    <p className="mt-1 text-xs text-[#6E6A63]">
                      在任意电脑上传的自然光图片与视频都会永久保存在 Supabase 云存储中，随时跨设备复用。
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={refreshMediaLibrary}
                    className="border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-1.5 text-xs hover:border-[#1C1B19]"
                  >
                    刷新列表
                  </button>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {mediaLibrary.map((item) => (
                    <div key={item.url} className="border border-[#DDD6C8] bg-[#F7F5F0]">
                      <div className="relative aspect-[4/3] overflow-hidden bg-[#EBE6DC]">
                        {item.type === 'video' ? (
                          <video
                            src={resolveAssetUrl(item.url)}
                            muted
                            controls
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <img
                            src={resolveAssetUrl(item.url)}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        )}
                        {item.source === 'cloud' && (
                          <span className="absolute right-1.5 top-1.5 rounded bg-[#9A8465] px-1.5 py-0.5 text-[9px] text-[#F7F5F0]">
                            云端
                          </span>
                        )}
                      </div>
                      <div className="p-2">
                        <p className="truncate text-[11px] font-medium text-[#1C1B19]">{item.name}</p>
                        <p className="truncate text-[10px] text-[#8A847A]">{item.url}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
