import { useEffect, useState } from 'react';
import useSWR from 'swr';
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  FileText,
  Globe,
  RefreshCw,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { resolveMediaUrl } from '../api/media';
import { getProjects } from '../api/portfolioAPI';
import { OsLayout } from '../components/OsLayout';
import { StarringInBox } from '../components/StarringInBox';
import { StatusBadge } from '../components/StatusBadge';
import { TypingText } from '../components/TypingText';
import { useProfile } from '../hooks/useProfile';

type RightWidgetMode = 'latest' | 'terminal';
type TerminalCmd = 'whoami' | 'ls' | 'stack' | 'status';

export function OverviewPage() {
  const { profile, error: profileError, isLoading: profileLoading, mutate: retryProfile } =
    useProfile();
  const [widgetMode, setWidgetMode] = useState<RightWidgetMode>('terminal');
  const [termCmd, setTermCmd] = useState<TerminalCmd>('whoami');
  const [visibleChars, setVisibleChars] = useState<number>(0);

  const { data: projects } = useSWR('public-projects', getProjects, {
    revalidateOnFocus: false,
  });

  const publishedProjects = projects ?? [];
  const latestProject = publishedProjects[0] ?? null;
  const resolvedAvatarUrl = resolveMediaUrl(profile?.avatarUrl) ?? '/avatar.jpg';

  const terminalResponses: Record<TerminalCmd, { cmd: string; output: string }> = {
    whoami: {
      cmd: 'whoami',
      output: profile
        ? `${profile.name} — ${profile.role}\nLocation: ${profile.location}`
        : 'Loading operator profile...',
    },
    ls: {
      cmd: 'ls C:\\PORTFOLIO\\PROJECTS.DIR',
      output:
        publishedProjects.length > 0
          ? publishedProjects.map((p) => `[DIR] ${p.projectName} (${p.status})`).join('\n')
          : '(0 published projects — launch ADMIN.EXE to add one)',
    },
    stack: {
      cmd: 'cat stack.cfg',
      output: 'TypeScript · React · Node.js · Express · PostgreSQL · Java',
    },
    status: {
      cmd: 'sys --status',
      output: profile
        ? `STATUS: ${profile.availability.toUpperCase()}\nEMAIL: ${profile.links.email}`
        : 'STATUS: LOADING...',
    },
  };

  const fullOutput = terminalResponses[termCmd].output;

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (!profile || widgetMode !== 'terminal') return;
    if (reducedMotion || visibleChars >= fullOutput.length) return;

    const timer = window.setInterval(() => {
      setVisibleChars((prev) => {
        const next = prev + 3;
        if (next >= fullOutput.length) {
          window.clearInterval(timer);
          return fullOutput.length;
        }
        return next;
      });
    }, 16);

    return () => window.clearInterval(timer);
  }, [profile, widgetMode, termCmd, fullOutput.length, visibleChars, reducedMotion]);

  const handleRunCommand = (cmd: TerminalCmd) => {
    setTermCmd(cmd);
    setVisibleChars(0);
  };

  const shownOutput = reducedMotion ? fullOutput : fullOutput.slice(0, visibleChars);

  if (!profile) {
    return (
      <OsLayout
        activePathLabel="C:\PORTFOLIO\README.TXT"
        activeWindowLabel="README.TXT"
      >
        {profileError && !profileLoading ? (
          <div className="border-2 border-rose-700 bg-rose-100 dark:bg-rose-950/50 p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono-spec text-xs font-bold text-rose-900 dark:text-rose-200">
                ERR_PROFILE_UNREACHABLE
              </p>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
                Could not load operator profile from the Express API. Make sure the backend server is running.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void retryProfile()}
              className="os-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-spec font-bold"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              RETRY
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 flex-1" aria-busy="true">
            <div className="xl:col-span-7 bg-[var(--os-card)] border-2 border-[var(--os-border)] p-8 animate-pulse min-h-[420px]" />
            <div className="xl:col-span-5 flex flex-col gap-5">
              <div className="bg-[var(--os-card)] border-2 border-[var(--os-border)] h-52 animate-pulse" />
              <div className="flex-1 bg-[var(--os-card)] border-2 border-[var(--os-border)] min-h-[220px] animate-pulse" />
            </div>
          </div>
        )}
      </OsLayout>
    );
  }

  return (
    <OsLayout
      activePathLabel="C:\PORTFOLIO\README.TXT"
      activeWindowLabel="README.TXT"
      titleRightSlot={
        <span className="px-2 py-0.5 bg-emerald-200 dark:bg-emerald-500/25 text-emerald-950 dark:text-emerald-200 border border-[var(--os-border)] font-mono-spec text-[11px] font-bold">
          {profile.availability}
        </span>
      }
      statusRight={
        <span>
          USER: {profile.name.toUpperCase()} · {profile.revision}
        </span>
      }
    >
      <div className="flex-1 flex flex-col justify-between gap-6">
        {/* Main 7/5 Asymmetric Grid inside the Inset Canvas */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch flex-1">
          {/* Left 7 cols: Editorial Retro Intro Card */}
          <div className="xl:col-span-7 bg-[var(--os-card)] border-2 border-[var(--os-border)] shadow-[4px_4px_0_var(--os-shadow)] p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono-spec text-xs font-bold uppercase tracking-wider text-[var(--accent)] min-h-[1.25rem]">
                    &gt;{' '}
                    <TypingText
                      key={profile.typingRoles.join('|')}
                      phrases={profile.typingRoles}
                      loop
                      typeSpeedMs={48}
                      deleteSpeedMs={26}
                      pauseMs={1800}
                    />
                  </p>
                  <h1 className="mt-2 font-pixel text-2xl sm:text-4xl leading-tight text-[var(--ink)]">
                    <TypingText
                      key={profile.headline}
                      phrases={[profile.headline]}
                      loop={false}
                      typeSpeedMs={22}
                      hideCursorOnDone
                      reserveSpace
                    />
                  </h1>
                </div>

                {/* Animated Retro Pixel Workstation Graphic */}
                <div
                  aria-hidden="true"
                  className="hidden sm:flex shrink-0 w-20 h-20 bg-[var(--os-chrome)] border-2 border-[var(--os-border)] shadow-[3px_3px_0_var(--os-shadow)] items-center justify-center p-2"
                >
                  <svg
                    className="w-full h-full"
                    viewBox="0 0 16 16"
                    shapeRendering="crispEdges"
                  >
                    <rect x="1" y="1" width="14" height="10" fill="#1b1b18" />
                    <rect x="2" y="2" width="12" height="8" fill="#1d3b7a" />
                    <rect className="os-pc-bar-1" x="3" y="3" width="5" height="1" fill="#38e8ff" />
                    <rect className="os-pc-bar-2" x="3" y="5" width="8" height="1" fill="#ffffff" />
                    <rect x="3" y="7" width="4" height="1" fill="#4ade80" />
                    <rect x="6" y="11" width="4" height="1" fill="#8a867a" />
                    <rect x="2" y="12" width="12" height="3" fill="#1b1b18" />
                    <rect x="3" y="13" width="7" height="1" fill="#e6e3da" />
                    <rect className="os-led" x="11" y="13" width="2" height="1" fill="#4ade80" />
                  </svg>
                </div>
              </div>

              <div className="mt-5 space-y-3 text-sm sm:text-base leading-relaxed text-[var(--ink-muted)] max-w-2xl">
                {profile.summary
                  .split(/\n\s*\n/)
                  .filter(Boolean)
                  .map((paragraph, idx) => (
                    <p key={`${idx}-${paragraph.slice(0, 16)}`}>{paragraph}</p>
                  ))}
              </div>

              {/* Recessed Current Focus Note (balances vertical rhythm cleanly) */}
              <div className="mt-5 bg-[var(--os-well)] border-2 border-dashed border-[var(--line)] px-4 py-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2 font-mono-spec text-[11px] font-bold">
                  <span className="text-[var(--accent)]">// CURRENT_FOCUS.TXT</span>
                  <span className="text-[var(--ink-faint)] uppercase">{profile.location}</span>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-[var(--ink-muted)]">
                  {profile.currentFocus}
                </p>
              </div>
            </div>

            <div className="space-y-5">
              {/* Starring In: School & Experience Box */}
              <StarringInBox items={profile.starringIn} />

              {/* Primary Actions */}
              <div className="pt-4 border-t-2 border-dashed border-[var(--line)] flex flex-wrap items-center gap-2.5">
                <Link
                  to="/projects"
                  className="group os-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-mono-spec font-bold"
                >
                  <span>OPEN PROJECTS.DIR</span>
                  <ArrowRight className="w-3.5 h-3.5 os-arrow-nudge" />
                </Link>

                <Link
                  to="/resume"
                  className="os-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono-spec font-bold"
                >
                  <FileText className="w-3.5 h-3.5" />
                  VIEW RESUME.PDF
                </Link>

                <a
                  href={profile.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className="os-btn inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono-spec font-bold"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  GitHub
                  <ArrowUpRight className="w-3 h-3" />
                </a>

                <a
                  href={profile.links.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="os-btn inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono-spec font-bold"
                >
                  <Globe className="w-3.5 h-3.5" />
                  LinkedIn
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Right 5 cols: OPERATOR_ID.EXE + LATEST_BUILD / TERMINAL sub-windows */}
          <div className="xl:col-span-5 flex flex-col gap-5">
            {/* Sub-panel 1: OPERATOR_ID.EXE (Portrait Frame + Operator Metadata) */}
            <div className="bg-[var(--os-card)] border-2 border-[var(--os-border)] shadow-[4px_4px_0_var(--os-shadow)] flex flex-col">
              <div className="px-3.5 py-2 border-b-2 border-[var(--os-border)] bg-[var(--os-titlebar)] flex items-center justify-between font-mono-spec text-xs font-bold text-[var(--os-titlebar-ink)]">
                <span>C:\PORTFOLIO\OPERATOR_ID.EXE</span>
                <span className="inline-flex items-center gap-1.5 text-emerald-200 dark:text-emerald-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block os-led" />
                  ONLINE
                </span>
              </div>
              <div className="p-4 flex flex-col sm:flex-row items-stretch gap-4">
                {/* Framed Retro Operator Portrait */}
                <div className="w-36 sm:w-32 shrink-0 mx-auto sm:mx-0 os-portrait-frame bg-[var(--os-well)] border-2 border-[var(--os-border)] shadow-[3px_3px_0_var(--os-shadow)] flex flex-col overflow-hidden">
                  <div className="relative aspect-[3/4] flex-1 bg-[var(--os-chrome)] overflow-hidden">
                    <img
                      src={resolvedAvatarUrl}
                      alt={`${profile.name} portrait`}
                      className="w-full h-full object-cover object-center"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 os-portrait-scanline opacity-40"
                    />
                  </div>
                  <div className="px-2 py-1 border-t-2 border-[var(--os-border)] bg-[var(--os-chrome)] flex items-center justify-between font-mono-spec text-[10px] font-bold text-[var(--ink)]">
                    <span>{profile.avatarBadge}</span>
                    <span className="text-[var(--ink-faint)]">JPG</span>
                  </div>
                </div>

                {/* Operator Metadata Table */}
                <div className="flex-1 min-w-0 flex flex-col justify-between gap-2 font-mono-spec text-xs">
                  <div className="flex items-center justify-between gap-2 border-b border-dashed border-[var(--line)] pb-2">
                    <span className="text-[var(--ink-faint)] shrink-0">OPERATOR</span>
                    <span className="font-bold text-[var(--ink)] truncate">{profile.name}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-b border-dashed border-[var(--line)] pb-2">
                    <span className="text-[var(--ink-faint)] shrink-0">LOCATION</span>
                    <span className="font-bold text-[var(--ink)] truncate">{profile.location}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-b border-dashed border-[var(--line)] pb-2">
                    <span className="text-[var(--ink-faint)] shrink-0">PUBLISHED BUILDS</span>
                    <span className="font-bold text-[var(--accent)] shrink-0">
                      {publishedProjects.length}{' '}
                      {publishedProjects.length === 1 ? 'PROJECT' : 'PROJECTS'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[var(--ink-faint)] shrink-0">CONTACT</span>
                    <Link
                      to="/contact"
                      className="font-bold text-[var(--accent)] hover:underline truncate"
                    >
                      {profile.links.email}
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Sub-panel 2: Switchable LATEST_BUILD.LNK / TERMINAL.BAT */}
            <div className="flex-1 bg-[var(--os-card)] border-2 border-[var(--os-border)] shadow-[4px_4px_0_var(--os-shadow)] flex flex-col justify-between">
              <div className="px-3.5 py-2 border-b-2 border-[var(--os-border)] bg-[var(--os-titlebar)] text-[var(--os-titlebar-ink)] flex items-center justify-between gap-2 font-mono-spec text-xs font-bold">
                <span className="truncate">
                  {widgetMode === 'latest'
                    ? 'C:\\PORTFOLIO\\LATEST_BUILD.LNK'
                    : 'C:\\PORTFOLIO\\TERMINAL.BAT'}
                </span>
                <div className="flex items-center gap-1 shrink-0 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      setWidgetMode('terminal');
                      setVisibleChars(0);
                    }}
                    className={`px-2 py-0.5 font-bold cursor-pointer border-2 ${
                      widgetMode === 'terminal'
                        ? 'bg-[var(--os-card)] text-[var(--ink)] border-[var(--os-border)] shadow-[1px_1px_0_var(--os-shadow)]'
                        : 'bg-black/20 text-[var(--os-titlebar-ink)] border-white/30 hover:bg-white/15'
                    }`}
                  >
                    Term
                  </button>
                  <button
                    type="button"
                    onClick={() => setWidgetMode('latest')}
                    className={`px-2 py-0.5 font-bold cursor-pointer border-2 ${
                      widgetMode === 'latest'
                        ? 'bg-[var(--os-card)] text-[var(--ink)] border-[var(--os-border)] shadow-[1px_1px_0_var(--os-shadow)]'
                        : 'bg-black/20 text-[var(--os-titlebar-ink)] border-white/30 hover:bg-white/15'
                    }`}
                  >
                    Build
                  </button>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                {widgetMode === 'latest' ? (
                  latestProject ? (
                    <div className="space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="font-pixel text-base text-[var(--ink)]">
                            {latestProject.projectName}
                          </h2>
                          <StatusBadge status={latestProject.status} />
                        </div>
                        <p className="mt-2 text-sm text-[var(--ink-muted)] line-clamp-3">
                          {latestProject.description}
                        </p>
                      </div>

                      <div className="space-y-3 pt-2">
                        {latestProject.techStack.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {latestProject.techStack.slice(0, 4).map((tech) => (
                              <span
                                key={tech}
                                className="px-2 py-0.5 text-[11px] font-mono-spec border border-[var(--os-border)] bg-[var(--os-well)] text-[var(--ink)]"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}
                        <div className="pt-2 border-t-2 border-dashed border-[var(--line)] flex items-center justify-between">
                          <Link
                            to={`/projects/${latestProject.id}`}
                            className="group os-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-spec font-bold"
                          >
                            <span>INSPECT SPEC.TXT</span>
                            <span className="os-arrow-nudge">→</span>
                          </Link>
                          <Link
                            to="/projects"
                            className="font-mono-spec text-xs font-bold text-[var(--accent)] hover:underline"
                          >
                            ALL PROJECTS →
                          </Link>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3 text-sm text-[var(--ink-muted)]">
                      <p className="font-mono-spec text-xs font-bold text-[var(--ink)]">
                        NO FEATURED BUILD YET
                      </p>
                      <p>
                        Add your first project in ADMIN.EXE and your newest build will automatically spotlight here.
                      </p>
                      <Link
                        to="/admin"
                        className="os-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-spec font-bold"
                      >
                        OPEN ADMIN.EXE →
                      </Link>
                    </div>
                  )
                ) : (
                  <div className="space-y-3 flex-1 flex flex-col justify-between">
                    <div className="bg-[#0e131f] text-emerald-400 border-2 border-[var(--os-border)] p-3.5 font-mono-spec text-xs space-y-1.5 flex-1 min-h-[120px]">
                      <div>C:\PORTFOLIO&gt; {terminalResponses[termCmd].cmd}</div>
                      <div className="text-slate-200 whitespace-pre-line">
                        {shownOutput}
                        <span aria-hidden="true" className="os-cursor text-emerald-400" />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 font-mono-spec text-xs">
                      {(['whoami', 'ls', 'stack', 'status'] as TerminalCmd[]).map((cmd) => (
                        <button
                          key={cmd}
                          type="button"
                          onClick={() => handleRunCommand(cmd)}
                          className={`px-2.5 py-1 font-bold ${
                            termCmd === cmd ? 'os-btn-primary' : 'os-btn'
                          }`}
                        >
                          {cmd}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </OsLayout>
  );
}
