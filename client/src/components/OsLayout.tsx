import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Code2,
  FileText,
  FolderOpen,
  Lock,
  Mail,
  Terminal,
} from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { OS_DOC_ID, PORTFOLIO_NAV } from '../config/navigation';
import { useProfile } from '../hooks/useProfile';
import { useTheme } from '../hooks/useTheme';
import { ThemeToggle } from './ThemeToggle';

interface OsLayoutProps {
  activePathLabel: string;
  activeWindowLabel?: string;
  titleRightSlot?: ReactNode;
  statusRight?: ReactNode;
  children: ReactNode;
}

function formatTorontoTime(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Toronto',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return new Date().toTimeString().slice(0, 5);
  }
}

const NAV_ICONS: Record<string, typeof Terminal> = {
  '/': Terminal,
  '/projects': FolderOpen,
  '/resume': FileText,
  '/contact': Mail,
};

export function OsLayout({
  activePathLabel,
  activeWindowLabel,
  titleRightSlot,
  statusRight,
  children,
}: OsLayoutProps) {
  const { theme, toggleTheme } = useTheme();
  const { profile } = useProfile();
  const { pathname } = useLocation();
  const [startOpen, setStartOpen] = useState(false);
  const [clock, setClock] = useState(formatTorontoTime);
  const startContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setClock(formatTorontoTime());
    }, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!startOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        startContainerRef.current &&
        !startContainerRef.current.contains(e.target as Node)
      ) {
        setStartOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setStartOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [startOpen]);

  const windowPill =
    activeWindowLabel ?? activePathLabel.split('\\').pop() ?? 'README.TXT';

  return (
    <div className="min-h-screen os-desktop-bg text-[var(--ink)] flex flex-col">
      {/* Slim Outer-Shell Top Bar (No duplicate nav links) */}
      <header className="px-3 sm:px-4 h-12 flex items-center justify-between gap-3 shrink-0">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-pixel text-sm font-bold text-[var(--ink)] px-2 py-1 bg-[var(--os-chrome)] border-2 border-[var(--os-border)] shadow-[2px_2px_0_var(--os-shadow)]"
        >
          <span
            aria-hidden="true"
            className="w-3 h-3 bg-[var(--os-titlebar)] border border-[var(--os-border)] inline-block"
          />
          PORTFOLIO_OS
        </Link>

        {/* Center profile status readout */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1 os-well font-mono-spec text-xs text-[var(--ink-muted)]">
          <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block os-led" />
          {profile ? (
            <>
              <span className="font-bold text-[var(--ink)]">{profile.name}</span>
              <span className="text-[var(--ink-faint)]">·</span>
              <span>{profile.location}</span>
            </>
          ) : (
            <span className="font-bold text-[var(--ink-faint)]">PORTFOLIO_OS · LOADING</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
          <Link
            to="/admin"
            className="os-btn-primary inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono-spec font-bold"
          >
            <Lock className="w-3 h-3" />
            ADMIN.EXE
          </Link>
        </div>
      </header>

      {/* Main App-Shell Area: Slim Left Sidebar Rail + Contrasting Full-Bleed Inset Canvas */}
      <div className="flex-1 flex flex-col lg:flex-row gap-3 px-3 sm:px-4 pb-3 min-h-0">
        {/* Left Vertical Icon Navbar (Horizontal compact strip on mobile/tablet) */}
        <aside className="lg:w-24 shrink-0 flex lg:flex-col items-center lg:items-stretch justify-between gap-2">
          <nav
            aria-label="OS Menu"
            className="flex lg:flex-col gap-1.5 w-full overflow-x-auto lg:overflow-visible pb-0.5 lg:pb-0"
          >
            {PORTFOLIO_NAV.map((item) => {
              const Icon = NAV_ICONS[item.to] ?? Terminal;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `shrink-0 flex-1 lg:flex-none px-2.5 py-2 lg:py-2.5 flex flex-row lg:flex-col items-center justify-center gap-1.5 font-mono-spec text-[11px] font-bold ${
                      isActive ? 'os-btn-primary' : 'os-btn'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Bottom sidebar utility shortcuts (desktop) */}
          <div className="hidden lg:flex flex-col gap-1.5 pt-3 border-t-2 border-dashed border-[var(--os-border)]/40">
            {profile?.links.github && (
              <a
                href={profile.links.github}
                target="_blank"
                rel="noreferrer"
                className="os-btn py-2 px-1 flex flex-col items-center gap-1 font-mono-spec text-[10px] font-bold"
              >
                <Code2 className="w-4 h-4" />
                <span>GITHUB</span>
              </a>
            )}
            <div className="os-well py-1.5 px-1 text-center font-mono-spec text-[11px] font-bold text-[var(--ink)]">
              TOR {clock}
            </div>
          </div>
        </aside>

        {/* Contrasting Main Inset Canvas Window (Stretches across remaining width & height) */}
        <section className="flex-1 min-w-0 os-window flex flex-col overflow-hidden">
          {/* Classic Pixel OS Window Titlebar */}
          <div className="bg-[var(--os-titlebar)] text-[var(--os-titlebar-ink)] px-3.5 py-2 border-b-2 border-[var(--os-border)] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <span
                aria-hidden="true"
                className="w-3 h-3 shrink-0 bg-[var(--os-chrome)] border border-[var(--os-border)] inline-block"
              />
              <span className="font-mono-spec text-xs font-bold tracking-wider truncate">
                {activePathLabel}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {titleRightSlot}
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

          {/* Contrasting Inner Inset Surface (Distinct color from outer desktop shell) */}
          <div className="flex-1 p-3 sm:p-4 flex flex-col min-h-0">
            <main
              key={pathname}
              className="flex-1 os-well os-crt-surface os-animate-window p-4 sm:p-6 lg:p-7 flex flex-col"
            >
              {children}
            </main>
          </div>

          {/* Integrated Pixel OS Status Bar + Interactive START Menu */}
          <footer className="px-3.5 py-2 border-t-2 border-[var(--os-border)] bg-[var(--os-chrome)] font-mono-spec text-xs flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div ref={startContainerRef} className="relative flex items-center gap-2">
              <button
                type="button"
                onClick={() => setStartOpen((prev) => !prev)}
                aria-expanded={startOpen}
                aria-haspopup="menu"
                className="os-btn-primary px-2.5 py-1 text-xs font-bold tracking-wider"
              >
                ■ START
              </button>

              <span className="os-well px-2.5 py-1 text-xs font-bold text-[var(--ink)]">
                {windowPill}
              </span>

              {startOpen && (
                <div
                  role="menu"
                  aria-label="Start menu"
                  className="absolute bottom-10 left-0 w-56 os-window os-animate-window z-40"
                >
                  <div className="bg-[var(--os-titlebar)] text-[var(--os-titlebar-ink)] px-3 py-1.5 border-b-2 border-[var(--os-border)] text-[11px] font-bold tracking-wider">
                    PORTFOLIO_OS MENU
                  </div>
                  <div className="p-1.5 space-y-1 bg-[var(--os-chrome)]">
                    {PORTFOLIO_NAV.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        role="menuitem"
                        onClick={() => setStartOpen(false)}
                        className="flex items-center justify-between px-2.5 py-1.5 text-xs font-bold text-[var(--ink)] hover:bg-[var(--os-titlebar)] hover:text-[var(--os-titlebar-ink)]"
                      >
                        <span>{item.label}</span>
                        <span className="text-[10px] opacity-75">{item.file}</span>
                      </Link>
                    ))}
                    <div className="my-1 border-t-2 border-dashed border-[var(--line)]" />
                    <Link
                      to="/admin"
                      role="menuitem"
                      onClick={() => setStartOpen(false)}
                      className="flex items-center justify-between px-2.5 py-1.5 text-xs font-bold text-[var(--ink)] hover:bg-[var(--os-titlebar)] hover:text-[var(--os-titlebar-ink)]"
                    >
                      <span>ADMIN WORKSPACE</span>
                      <span className="text-[10px] opacity-75">EXE</span>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 text-[11px] text-[var(--ink-muted)] font-bold">
              {statusRight ?? <span>{profile?.docId ?? OS_DOC_ID} · 640K OK</span>}
              <span className="lg:hidden">TOR {clock}</span>
            </div>
          </footer>
        </section>
      </div>
    </div>
  );
}
