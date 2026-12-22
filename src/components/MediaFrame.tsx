import React, { useRef, useState } from 'react';
import { Volume2, VolumeX, Play } from 'lucide-react';
import type { MediaAsset } from '../types/content';
import { resolveAssetUrl } from '../lib/supabase';

interface MediaFrameProps {
  media: MediaAsset;
  className?: string;
  aspectClass?: string;
  autoPlayLoop?: boolean;
  controls?: boolean;
  subtleZoom?: boolean;
  showCaption?: boolean;
}

export const MediaFrame: React.FC<MediaFrameProps> = ({
  media,
  className = '',
  aspectClass = 'aspect-[4/5]',
  autoPlayLoop = true,
  controls = false,
  subtleZoom = false,
  showCaption = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isMuted, setIsMuted] = useState(true);

  const resolvedUrl = resolveAssetUrl(media.url);
  const resolvedPoster = media.poster ? resolveAssetUrl(media.poster) : undefined;

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  return (
    <figure className={`relative overflow-hidden bg-[#EBE6DC] ${className}`}>
      <div className={`relative w-full overflow-hidden ${aspectClass}`}>
        {media.type === 'video' ? (
          <>
            <video
              ref={videoRef}
              src={resolvedUrl}
              poster={resolvedPoster}
              autoPlay={autoPlayLoop}
              loop={autoPlayLoop}
              muted={autoPlayLoop ? isMuted : false}
              controls={controls}
              playsInline
              preload="metadata"
              className="h-full w-full object-cover"
            />
            {autoPlayLoop && !controls && (
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5 rounded-full bg-[#1C1B19]/65 px-3 py-1.5 text-[10px] tracking-[0.16em] uppercase text-[#F7F5F0] backdrop-blur-sm transition hover:bg-[#1C1B19]"
              >
                {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                <span>Daylight Video</span>
              </button>
            )}
            {!autoPlayLoop && !controls && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#1C1B19]/15">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F7F5F0]/90 text-[#1C1B19] shadow-sm">
                  <Play className="ml-0.5 h-5 w-5" />
                </span>
              </div>
            )}
          </>
        ) : (
          <img
            src={resolvedUrl}
            alt={media.alt}
            loading="lazy"
            className={`h-full w-full object-cover transition-transform duration-700 ${
              subtleZoom ? 'animate-slow-drift' : ''
            }`}
          />
        )}
      </div>
      {showCaption && media.caption && (
        <figcaption className="border-t border-[#DDD6C8] bg-[#F7F5F0] px-4 py-2.5 text-[11px] tracking-[0.06em] text-[#6E6A63]">
          {media.caption}
        </figcaption>
      )}
    </figure>
  );
};
