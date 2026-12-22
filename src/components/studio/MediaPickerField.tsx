import React, { useRef, useState } from 'react';
import { Upload, FolderOpen, Film, Image as ImageIcon, Loader2, X, Cloud } from 'lucide-react';
import type { MediaAsset } from '../../types/content';
import { supabase, STORAGE_BUCKET, resolveAssetUrl } from '../../lib/supabase';

export interface MediaLibraryItem {
  url: string;
  name: string;
  type: 'image' | 'video';
  size: number;
  source?: 'cloud' | 'local' | 'builtin';
}

interface MediaPickerFieldProps {
  label: string;
  value: MediaAsset;
  onChange: (next: MediaAsset) => void;
  isLocalStudioAvailable: boolean;
  isCloudAdmin: boolean;
  mediaLibrary: MediaLibraryItem[];
  onRefreshLibrary: () => void;
  showCaptionField?: boolean;
}

const VIDEO_EXT_RE = /\.(mp4|mov|webm|m4v)$/i;

export const MediaPickerField: React.FC<MediaPickerFieldProps> = ({
  label,
  value,
  onChange,
  isLocalStudioAvailable,
  isCloudAdmin,
  mediaLibrary,
  onRefreshLibrary,
  showCaptionField = true,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    const isVideo = file.type.startsWith('video/') || VIDEO_EXT_RE.test(file.name);
    const mediaType: 'image' | 'video' = isVideo ? 'video' : 'image';

    if (file.size > 100 * 1024 * 1024) {
      setUploadError('单个文件请控制在 100MB 以内（高清自然光视频建议压缩至 5–25MB，海外加载更快）。');
      return;
    }

    setUploading(true);
    try {
      // 1. Primary: Upload directly to Supabase Cloud Storage when signed in as admin
      if (isCloudAdmin) {
        const extMatch = file.name.match(/\.([a-zA-Z0-9]+)$/);
        const ext = extMatch ? extMatch[1].toLowerCase() : isVideo ? 'mp4' : 'jpg';
        const safeBase = file.name
          .replace(/\.[^.]+$/, '')
          .replace(/[^a-zA-Z0-9_-]+/g, '-')
          .replace(/^-+|-+$/g, '')
          .slice(0, 40) || 'pearl';
        const folder = isVideo ? 'videos' : 'images';
        const objectPath = `${folder}/${Date.now()}-${safeBase}.${ext}`;

        const { error: uploadErr } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(objectPath, file, {
            cacheControl: '31536000',
            upsert: true,
            contentType: file.type || (isVideo ? 'video/mp4' : 'image/jpeg'),
          });

        if (uploadErr) {
          throw new Error(`云端存储上传失败：${uploadErr.message}`);
        }

        const { data: publicUrlData } = supabase.storage
          .from(STORAGE_BUCKET)
          .getPublicUrl(objectPath);

        onChange({
          ...value,
          type: mediaType,
          url: publicUrlData.publicUrl,
        });
        onRefreshLibrary();
        return;
      }

      // 2. Fallback: Upload to local Vite dev server if running locally
      if (isLocalStudioAvailable) {
        const res = await fetch('/api/studio/upload', {
          method: 'POST',
          headers: {
            'X-File-Name': encodeURIComponent(file.name),
            'Content-Type': file.type || 'application/octet-stream',
          },
          body: file,
        });
        const json = (await res.json()) as {
          ok?: boolean;
          url?: string;
          type?: 'image' | 'video';
          error?: string;
        };
        if (!res.ok || !json.ok || !json.url || !json.type) {
          throw new Error(json.error || '本地上传失败');
        }
        onChange({
          ...value,
          type: json.type,
          url: json.url,
        });
        onRefreshLibrary();
        return;
      }

      throw new Error('请先登录云端管理员账号后再上传图片或视频。');
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : String(err));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const previewUrl = resolveAssetUrl(value.url);
  const previewPoster = value.poster ? resolveAssetUrl(value.poster) : undefined;

  return (
    <div className="border border-[#DDD6C8] bg-[#FAF8F4] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#1C1B19]">{label}</span>
        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/mp4,video/webm,video/quicktime"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 bg-[#1C1B19] px-3 py-1.5 text-[11px] text-[#F7F5F0] transition hover:bg-[#3A3732] disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : isCloudAdmin ? (
              <Cloud className="h-3.5 w-3.5" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            <span>{uploading ? '上传中...' : isCloudAdmin ? '上传到云端（图/视频）' : '上传图片/视频'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onRefreshLibrary();
              setPickerOpen((o) => !o);
            }}
            className="inline-flex items-center gap-1.5 border border-[#DDD6C8] bg-[#F7F5F0] px-3 py-1.5 text-[11px] text-[#1C1B19] transition hover:border-[#9A8465]"
          >
            <FolderOpen className="h-3.5 w-3.5 text-[#9A8465]" />
            <span>从媒体库选择</span>
          </button>
        </div>
      </div>

      {uploadError && <p className="mt-2 text-xs text-red-700">{uploadError}</p>}

      <div className="mt-3 grid gap-4 sm:grid-cols-12">
        {/* Live Preview */}
        <div className="sm:col-span-4">
          <div className="relative aspect-[4/3] overflow-hidden border border-[#DDD6C8] bg-[#EBE6DC]">
            {value.type === 'video' ? (
              <video
                src={previewUrl}
                poster={previewPoster}
                muted
                controls
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              <img src={previewUrl} alt={value.alt} className="h-full w-full object-cover" />
            )}
            <span className="absolute left-2 top-2 inline-flex items-center gap-1 bg-[#1C1B19]/80 px-2 py-0.5 text-[10px] text-[#F7F5F0]">
              {value.type === 'video' ? (
                <>
                  <Film className="h-3 w-3" /> 视频
                </>
              ) : (
                <>
                  <ImageIcon className="h-3 w-3" /> 图片
                </>
              )}
            </span>
          </div>
        </div>

        {/* Fields */}
        <div className="space-y-2.5 sm:col-span-8">
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] text-[#6E6A63]">素材类型</label>
              <select
                value={value.type}
                onChange={(e) => onChange({ ...value, type: e.target.value as 'image' | 'video' })}
                className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-2.5 py-1.5 text-xs text-[#1C1B19]"
              >
                <option value="image">图片 (Image)</option>
                <option value="video">视频 (Video MP4/MOV)</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-[11px] text-[#6E6A63]">
                云端链接或本地路径（上传后自动填入）
              </label>
              <input
                type="text"
                value={value.url}
                onChange={(e) => onChange({ ...value, url: e.target.value })}
                className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-2.5 py-1.5 text-xs text-[#1C1B19]"
              />
            </div>
          </div>

          {value.type === 'video' && (
            <div>
              <label className="block text-[11px] text-[#6E6A63]">
                视频封面图链接（可选，视频加载前展示）
              </label>
              <input
                type="text"
                value={value.poster || ''}
                onChange={(e) => onChange({ ...value, poster: e.target.value })}
                placeholder="/media/edison-rounds.svg"
                className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-2.5 py-1.5 text-xs text-[#1C1B19]"
              />
            </div>
          )}

          <div className={showCaptionField ? 'grid gap-2 sm:grid-cols-2' : ''}>
            <div>
              <label className="block text-[11px] text-[#6E6A63]">英文替代描述（SEO / Alt）</label>
              <input
                type="text"
                value={value.alt}
                onChange={(e) => onChange({ ...value, alt: e.target.value })}
                className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-2.5 py-1.5 text-xs text-[#1C1B19]"
              />
            </div>
            {showCaptionField && (
              <div>
                <label className="block text-[11px] text-[#6E6A63]">图注/实拍说明（英文，可选）</label>
                <input
                  type="text"
                  value={value.caption || ''}
                  onChange={(e) => onChange({ ...value, caption: e.target.value })}
                  className="mt-1 w-full border border-[#DDD6C8] bg-[#F7F5F0] px-2.5 py-1.5 text-xs text-[#1C1B19]"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Inline Media Library Picker */}
      {pickerOpen && (
        <div className="mt-4 border-t border-[#DDD6C8] pt-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-medium text-[#7B674B]">
              云端 & 内置媒体库（共 {mediaLibrary.length} 个素材）
            </span>
            <button
              type="button"
              onClick={() => setPickerOpen(false)}
              className="text-[#6E6A63] hover:text-[#1C1B19]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {mediaLibrary.length === 0 ? (
            <p className="text-xs text-[#6E6A63]">
              暂无已上传素材，点击“上传到云端（图/视频）”即可直接添加你的自然光实拍素材。
            </p>
          ) : (
            <div className="grid max-h-56 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-5">
              {mediaLibrary.map((item) => (
                <button
                  key={item.url}
                  type="button"
                  onClick={() => {
                    onChange({ ...value, type: item.type, url: item.url });
                    setPickerOpen(false);
                  }}
                  className="group overflow-hidden border border-[#DDD6C8] bg-[#F7F5F0] text-left transition hover:border-[#1C1B19]"
                >
                  <div className="relative aspect-square bg-[#EBE6DC]">
                    {item.type === 'video' ? (
                      <div className="flex h-full items-center justify-center bg-[#1C1B19] text-[#F7F5F0]">
                        <Film className="h-5 w-5" />
                      </div>
                    ) : (
                      <img
                        src={resolveAssetUrl(item.url)}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                    {item.source === 'cloud' && (
                      <span className="absolute right-1 top-1 rounded bg-[#9A8465] px-1 py-0.5 text-[9px] text-[#F7F5F0]">
                        云端
                      </span>
                    )}
                  </div>
                  <p className="truncate px-1.5 py-1 text-[10px] text-[#3A3732]">{item.name}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
