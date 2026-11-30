import { PORTFOLIO_SECTIONS, PROFILE } from '../config/profile';
import type { ThemeMode } from '../hooks/useTheme';
import { ThemeToggle } from './ThemeToggle';

interface SpecIndexRailProps {
  activeSection: string;
  projectCount: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function SpecIndexRail({
  activeSection,
  projectCount,
  theme,
  onToggleTheme,
}: SpecIndexRailProps) {
  return (
    <>
      {/* Mobile / Tablet sticky header */}
      <header className="lg:hidden sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur-sm px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <a href="#overview" className="font-serif-display text-lg font-medium tracking-tight text-[var(--ink)]">
            {PROFILE.name}
          </a>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
        <nav aria-label="Section index" className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {PORTFOLIO_SECTIONS.map((sec) => {
            const active = activeSection === sec.id;
            return (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className={`shrink-0 px-2 py-1 text-[11px] font-mono-spec border transition-colors ${
                  active
                    ? 'bg-[var(--ink)] text-[var(--surface)] border-[var(--ink)]'
                    : 'border-[var(--line)] text-[var(--ink-muted)] hover:border-[var(--ink-muted)]'
                }`}
              >
                {sec.code} {sec.label}
              </a>
            );
          })}
        </nav>
      </header>

      {/* Desktop left sticky spec rail */}
      <aside className="hidden lg:flex lg:flex-col lg:justify-between lg:sticky lg:top-0 lg:h-screen lg:w-64 shrink-0 border-r border-[var(--line)] bg-[var(--surface)] px-6 py-8">
        <div>
          <div className="pb-5 border-b border-[var(--line)]">
            <p className="font-mono-spec text-[11px] tracking-widest text-[var(--ink-faint)]">
              {PROFILE.docId}
            </p>
            <a
              href="#overview"
              className="mt-1.5 block font-serif-display text-2xl font-medium tracking-tight text-[var(--ink)]"
            >
              {PROFILE.name}
            </a>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">{PROFILE.role}</p>
          </div>

          <nav aria-label="Section index" className="mt-6 space-y-1">
            <p className="font-mono-spec text-[10px] tracking-widest text-[var(--ink-faint)] mb-2.5 px-2">
              INDEX
            </p>
            {PORTFOLIO_SECTIONS.map((sec) => {
              const active = activeSection === sec.id;
              return (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className={`flex items-center justify-between px-2.5 py-2 text-xs font-mono-spec border transition-colors ${
                    active
                      ? 'bg-[var(--ink)] text-[var(--surface)] border-[var(--ink)]'
                      : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--line)] hover:bg-[var(--surface-elevated)]'
                  }`}
                >
                  <span>
                    <span className="opacity-65 mr-2">{sec.code}</span>
                    {sec.label}
                  </span>
                  {sec.id === 'projects' && (
                    <span className="text-[10px] opacity-75">[{projectCount}]</span>
                  )}
                </a>
              );
            })}
          </nav>
        </div>

        <div className="pt-5 border-t border-[var(--line)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono-spec text-[11px] text-[var(--ink-faint)]">
              {PROFILE.revision}
            </span>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          </div>
          <p className="font-mono-spec text-[11px] text-[var(--ink-faint)]">
            {PROFILE.location}
          </p>
        </div>
      </aside>
    </>
  );
}
