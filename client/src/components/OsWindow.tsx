import type { ReactNode } from 'react';

interface OsWindowProps {
  id?: string;
  title: string;
  rightSlot?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
  inset?: boolean;
}

export function OsWindow({
  id,
  title,
  rightSlot,
  footer,
  children,
  className = '',
  inset = true,
}: OsWindowProps) {
  return (
    <section id={id} className={`os-window scroll-mt-20 ${className}`}>
      {/* Classic OS Titlebar */}
      <div className="bg-[var(--os-titlebar)] text-[var(--os-titlebar-ink)] px-3 py-2 border-b-2 border-[var(--os-border)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span
            aria-hidden="true"
            className="w-3 h-3 shrink-0 bg-[var(--os-chrome)] border border-[var(--os-border)] inline-block"
          />
          <span className="font-mono-spec text-xs font-bold tracking-wider truncate">
            {title}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {rightSlot}
          <div className="hidden sm:flex items-center gap-1" aria-hidden="true">
            <span className="w-5 h-5 inline-flex items-center justify-center text-[11px] font-mono-spec font-bold bg-[var(--os-chrome)] text-[var(--ink)] border border-[var(--os-border)]">
              _
            </span>
            <span className="w-5 h-5 inline-flex items-center justify-center text-[11px] font-mono-spec font-bold bg-[var(--os-chrome)] text-[var(--ink)] border border-[var(--os-border)]">
              □
            </span>
            <span className="w-5 h-5 inline-flex items-center justify-center text-[11px] font-mono-spec font-bold bg-[var(--os-chrome)] text-[var(--ink)] border border-[var(--os-border)]">
              ×
            </span>
          </div>
        </div>
      </div>

      {/* Window Body */}
      <div className="p-3 sm:p-4">
        {inset ? <div className="os-well p-4 sm:p-6">{children}</div> : children}
      </div>

      {/* Optional Window Status Strip */}
      {footer && (
        <div className="px-3.5 py-1.5 border-t-2 border-[var(--os-border)] bg-[var(--os-chrome)] font-mono-spec text-[11px] text-[var(--ink-muted)] flex flex-wrap items-center justify-between gap-2">
          {footer}
        </div>
      )}
    </section>
  );
}
