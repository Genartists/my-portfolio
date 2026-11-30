import { useState } from 'react';
import { Film, Image as ImageIcon } from 'lucide-react';
import { resolveMediaUrl } from '../api/media';
import type { MediaType } from '../types/project';

interface ProjectMediaProps {
  mediaUrl: string | null;
  mediaType: MediaType;
  projectName: string;
  aspectClass?: string;
  interactiveVideo?: boolean;
  compact?: boolean;
}

export function ProjectMedia({
  mediaUrl,
  mediaType,
  projectName,
  aspectClass = 'aspect-[16/10]',
  interactiveVideo = false,
  compact = false,
}: ProjectMediaProps) {
  const resolved = resolveMediaUrl(mediaUrl);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const hasFailed = Boolean(resolved && failedUrl === resolved);

  if (!resolved || hasFailed) {
    return (
      <div
        className={`${aspectClass} w-full blueprint-grid bg-[var(--surface-subtle)] border border-[var(--line)] flex flex-col items-center justify-center gap-2 text-[var(--ink-faint)] ${compact ? 'p-2' : 'p-4'}`}
      >
        {mediaType === 'video' ? (
          <Film className={compact ? 'w-4 h-4 opacity-65' : 'w-6 h-6 opacity-60'} />
        ) : (
          <ImageIcon className={compact ? 'w-4 h-4 opacity-65' : 'w-6 h-6 opacity-60'} />
        )}
        {!compact && (
          <span className="font-mono-spec text-[11px] uppercase tracking-widest">
            {hasFailed ? 'MEDIA UNAVAILABLE' : `${mediaType.toUpperCase()} PREVIEW`}
          </span>
        )}
      </div>
    );
  }

  if (mediaType === 'video') {
    return (
      <div
        className={`${aspectClass} w-full overflow-hidden border border-[var(--line)] bg-black`}
      >
        <video
          src={resolved}
          controls={interactiveVideo}
          muted={!interactiveVideo}
          playsInline
          preload="metadata"
          onError={() => setFailedUrl(resolved)}
          className="w-full h-full object-cover"
          aria-label={`${projectName} video preview`}
        />
      </div>
    );
  }

  return (
    <div
      className={`${aspectClass} w-full overflow-hidden border border-[var(--line)] bg-[var(--surface-subtle)]`}
    >
      <img
        src={resolved}
        alt={`${projectName} preview`}
        loading="lazy"
        onError={() => setFailedUrl(resolved)}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
      />
    </div>
  );
}
