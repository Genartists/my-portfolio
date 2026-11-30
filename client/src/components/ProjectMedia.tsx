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
        className={`${aspectClass} w-full os-well blueprint-grid flex flex-col items-center justify-center gap-1.5 text-[var(--ink-faint)] ${compact ? 'p-2' : 'p-4'}`}
      >
        {mediaType === 'video' ? (
          <Film className={compact ? 'w-4 h-4' : 'w-6 h-6'} />
        ) : (
          <ImageIcon className={compact ? 'w-4 h-4' : 'w-6 h-6'} />
        )}
        {!compact && (
          <span className="font-mono-spec text-[11px] font-bold uppercase tracking-wider">
            {hasFailed ? 'MEDIA ERROR' : `${mediaType.toUpperCase()}.BMP`}
          </span>
        )}
      </div>
    );
  }

  if (mediaType === 'video') {
    return (
      <div className={`${aspectClass} w-full overflow-hidden os-well bg-black`}>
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
    <div className={`${aspectClass} w-full overflow-hidden os-well`}>
      <img
        src={resolved}
        alt={`${projectName} preview`}
        loading="lazy"
        onError={() => setFailedUrl(resolved)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}
