import { Award, Briefcase, GraduationCap } from 'lucide-react';
import { resolveMediaUrl } from '../api/media';
import type { StarringItem, StarringKind } from '../types/profile';

interface StarringInBoxProps {
  items: StarringItem[];
  compact?: boolean;
}

function renderKindIcon(kind: StarringKind) {
  if (kind === 'education') {
    return <GraduationCap className="w-5 h-5 text-[var(--accent)]" />;
  }
  if (kind === 'achievement') {
    return <Award className="w-5 h-5 text-amber-600 dark:text-amber-300" />;
  }
  return <Briefcase className="w-5 h-5 text-emerald-700 dark:text-emerald-300" />;
}

export function StarringInBox({ items, compact = false }: StarringInBoxProps) {
  const visibleItems = items.filter((item) => item.title.trim() || item.organization.trim());
  if (visibleItems.length === 0) return null;

  return (
    <div className="bg-[var(--os-well)] border-2 border-[var(--os-border)] shadow-[3px_3px_0_var(--os-shadow)] overflow-hidden">
      <div className="px-3.5 py-1.5 border-b-2 border-[var(--os-border)] bg-[var(--os-titlebar)] text-[var(--os-titlebar-ink)] flex items-center justify-between font-mono-spec text-[11px] font-bold tracking-wider">
        <span>STARRING IN</span>
        <span className="text-white/75 uppercase">EDU · EXP</span>
      </div>

      <div
        className={`${
          compact ? 'p-3 gap-3' : 'p-3.5 sm:p-4 gap-3.5'
        } grid grid-cols-1 sm:grid-cols-2`}
      >
        {visibleItems.map((item, idx) => {
          const logoSrc = resolveMediaUrl(item.logoUrl);
          return (
            <div
              key={`${idx}-${item.title}-${item.organization}`}
              className="flex items-center gap-3 min-w-0 bg-[var(--os-card)] border-2 border-[var(--os-border)] p-2.5 shadow-[2px_2px_0_var(--os-shadow)]"
            >
              <div
                className={`${
                  compact ? 'w-10 h-10' : 'w-11 h-11'
                } shrink-0 border-2 border-[var(--os-border)] bg-[var(--os-well)] flex items-center justify-center overflow-hidden`}
              >
                {logoSrc ? (
                  <img
                    src={logoSrc}
                    alt={`${item.organization || item.title} logo`}
                    className="w-full h-full object-contain p-1"
                  />
                ) : (
                  renderKindIcon(item.kind)
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div
                  className={`${
                    compact ? 'text-xs' : 'text-xs sm:text-sm'
                  } font-bold text-[var(--ink)] leading-snug truncate`}
                  title={item.title}
                >
                  {item.title || 'Role / Program'}
                </div>
                <div
                  className="text-xs text-[var(--ink-muted)] truncate"
                  title={item.organization}
                >
                  {item.organization || 'Organization'}
                </div>
                {item.period && (
                  <div className="mt-0.5 font-mono-spec text-[10px] font-bold uppercase text-[var(--ink-faint)] truncate">
                    {item.period}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
