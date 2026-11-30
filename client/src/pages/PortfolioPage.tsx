import { useEffect, useState } from 'react';
import useSWR from 'swr';
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  FileDown,
  Globe,
  Lock,
  RefreshCw,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { getProjects } from '../api/portfolioAPI';
import { ProjectBroadsheetCard } from '../components/ProjectBroadsheetCard';
import { SpecIndexRail } from '../components/SpecIndexRail';
import { PORTFOLIO_SECTIONS, PROFILE } from '../config/profile';
import { useTheme } from '../hooks/useTheme';
import type { ProjectStatus } from '../types/project';

type PublicFilter = 'all' | Exclude<ProjectStatus, 'archived'>;

export function PortfolioPage() {
  const { theme, toggleTheme } = useTheme();
  const [activeSection, setActiveSection] = useState('overview');
  const [statusFilter, setStatusFilter] = useState<PublicFilter>('all');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const {
    data: projects,
    error,
    isLoading,
    mutate,
  } = useSWR('public-projects', getProjects, {
    revalidateOnFocus: false,
  });

  useEffect(() => {
    const elements = PORTFOLIO_SECTIONS.map((s) =>
      document.getElementById(s.id)
    ).filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: [0.1, 0.4] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.links.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.links.email}`;
    }
  };

  const allProjects = projects ?? [];
  const filteredProjects =
    statusFilter === 'all'
      ? allProjects
      : allProjects.filter((p) => p.status === statusFilter);

  return (
    <div className="min-h-screen bg-[var(--surface)] text-[var(--ink)] lg:flex">
      <SpecIndexRail
        activeSection={activeSection}
        projectCount={allProjects.length}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="flex-1 min-w-0">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 lg:px-12 py-8 lg:py-12 space-y-16">
          {/* 00 OVERVIEW */}
          <section id="overview" className="scroll-mt-24">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--line)] font-mono-spec text-xs">
              <span className="text-[var(--ink-faint)]">
                SECTION 00 / OVERVIEW
              </span>
              <span className="inline-flex items-center gap-2 px-2.5 py-0.5 border border-emerald-600/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {PROFILE.availability}
              </span>
            </div>

            <div className="pt-8">
              <h1 className="font-serif-display text-4xl sm:text-5xl leading-[1.12] font-medium tracking-tight text-[var(--ink)] max-w-3xl">
                {PROFILE.headline}
              </h1>
              <p className="mt-5 text-base leading-relaxed text-[var(--ink-muted)] max-w-2xl">
                {PROFILE.summary}
              </p>

              {/* Spec readout strip */}
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 border border-[var(--line)] bg-[var(--surface-elevated)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--line)]">
                {PROFILE.metrics.map((metric) => (
                  <div key={metric.label} className="px-4 py-3.5">
                    <div className="font-mono-spec text-[11px] uppercase tracking-wider text-[var(--ink-faint)]">
                      {metric.label}
                    </div>
                    <div className="mt-1 font-mono-spec text-sm font-medium text-[var(--ink)]">
                      {metric.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Action links */}
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-mono-spec bg-[var(--ink)] text-[var(--surface)] border border-[var(--ink)] hover:opacity-90 transition-opacity cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Copied {PROFILE.links.email}
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      {PROFILE.links.email}
                    </>
                  )}
                </button>

                <a
                  href={PROFILE.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono-spec border border-[var(--line-strong)] bg-[var(--surface-elevated)] text-[var(--ink)] hover:border-[var(--ink)] transition-[border-color]"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  GitHub
                  <ArrowUpRight className="w-3 h-3 opacity-60" />
                </a>

                <a
                  href={PROFILE.links.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono-spec border border-[var(--line-strong)] bg-[var(--surface-elevated)] text-[var(--ink)] hover:border-[var(--ink)] transition-[border-color]"
                >
                  <Globe className="w-3.5 h-3.5" />
                  LinkedIn
                  <ArrowUpRight className="w-3 h-3 opacity-60" />
                </a>

                <a
                  href={PROFILE.links.resumeUrl}
                  target={PROFILE.links.resumeUrl === '#' ? undefined : '_blank'}
                  rel={PROFILE.links.resumeUrl === '#' ? undefined : 'noreferrer'}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono-spec border border-[var(--line-strong)] bg-[var(--surface-elevated)] text-[var(--ink)] hover:border-[var(--ink)] transition-[border-color]"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  Resume PDF
                </a>
              </div>
            </div>
          </section>

          {/* 01 PROJECTS */}
          <section id="projects" className="scroll-mt-24">
            <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[var(--line)]">
              <div>
                <p className="font-mono-spec text-xs text-[var(--ink-faint)]">
                  SECTION 01 / SELECTED WORK
                </p>
                <h2 className="mt-1 font-serif-display text-3xl font-medium tracking-tight text-[var(--ink)]">
                  Projects &amp; Case Studies
                </h2>
              </div>

              {allProjects.length > 0 && (
                <div className="flex items-center gap-1 font-mono-spec text-xs" role="group" aria-label="Filter projects by status">
                  {(['all', 'completed', 'ongoing'] as PublicFilter[]).map((filter) => {
                    const active = statusFilter === filter;
                    return (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setStatusFilter(filter)}
                        className={`px-2.5 py-1 uppercase border transition-[border-color] cursor-pointer ${
                          active
                            ? 'bg-[var(--ink)] text-[var(--surface)] border-[var(--ink)]'
                            : 'border-[var(--line)] text-[var(--ink-muted)] hover:border-[var(--line-strong)]'
                        }`}
                      >
                        {filter}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-6 space-y-5">
              {isLoading && (
                <div className="space-y-4" aria-busy="true">
                  {[0, 1].map((n) => (
                    <div
                      key={n}
                      className="h-56 border border-[var(--line)] bg-[var(--surface-elevated)] animate-pulse"
                    />
                  ))}
                </div>
              )}

              {error && !isLoading && (
                <div className="border border-rose-500/40 bg-rose-500/5 p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-mono-spec text-xs font-semibold text-rose-700 dark:text-rose-300">
                      ERR_FETCH_PROJECTS
                    </p>
                    <p className="mt-1 text-sm text-[var(--ink-muted)]">
                      Could not reach the portfolio API. Make sure the backend server and PostgreSQL are running.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => mutate()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-spec border border-[var(--line-strong)] bg-[var(--surface-elevated)] hover:border-[var(--ink)] cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Retry
                  </button>
                </div>
              )}

              {!isLoading && !error && allProjects.length === 0 && (
                <div className="blueprint-grid border border-dashed border-[var(--line-strong)] bg-[var(--surface-elevated)] p-10 text-center">
                  <p className="font-mono-spec text-xs uppercase tracking-widest text-[var(--ink-faint)]">
                    0 RECORDS FOUND
                  </p>
                  <h3 className="mt-2 font-serif-display text-2xl text-[var(--ink)]">
                    No published projects yet
                  </h3>
                  <p className="mt-2 text-sm text-[var(--ink-muted)] max-w-md mx-auto">
                    Add your first project from the admin workspace and it will automatically appear here.
                  </p>
                  <Link
                    to="/admin"
                    className="mt-5 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono-spec border border-[var(--ink)] bg-[var(--ink)] text-[var(--surface)] hover:opacity-90"
                  >
                    Open Admin Workspace →
                  </Link>
                </div>
              )}

              {!isLoading &&
                !error &&
                allProjects.length > 0 &&
                filteredProjects.length === 0 && (
                  <div className="border border-[var(--line)] bg-[var(--surface-elevated)] p-6 text-center text-sm text-[var(--ink-muted)]">
                    No <span className="font-mono-spec">{statusFilter}</span> projects yet.
                  </div>
                )}

              {!isLoading &&
                !error &&
                filteredProjects.map((project, idx) => (
                  <ProjectBroadsheetCard
                    key={project.id}
                    project={project}
                    index={idx}
                  />
                ))}
            </div>
          </section>

          {/* 02 SYSTEM SPECS */}
          <section id="specs" className="scroll-mt-24">
            <div className="pb-4 border-b border-[var(--line)]">
              <p className="font-mono-spec text-xs text-[var(--ink-faint)]">
                SECTION 02 / TECHNICAL MATRIX
              </p>
              <h2 className="mt-1 font-serif-display text-3xl font-medium tracking-tight text-[var(--ink)]">
                System Specifications
              </h2>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 border-t border-l border-[var(--line)] bg-[var(--surface-elevated)]">
              {PROFILE.specGroups.map((group) => (
                <div
                  key={group.code}
                  className="p-5 border-r border-b border-[var(--line)] flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-serif-display text-xl font-medium text-[var(--ink)]">
                        {group.label}
                      </h3>
                      <span className="font-mono-spec text-[11px] text-[var(--ink-faint)]">
                        {group.code}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                      {group.notes}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="px-2 py-0.5 text-xs font-mono-spec border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 03 CREDENTIALS */}
          <section id="credentials" className="scroll-mt-24">
            <div className="pb-4 border-b border-[var(--line)]">
              <p className="font-mono-spec text-xs text-[var(--ink-faint)]">
                SECTION 03 / EDUCATION &amp; ACHIEVEMENTS
              </p>
              <h2 className="mt-1 font-serif-display text-3xl font-medium tracking-tight text-[var(--ink)]">
                Credentials
              </h2>
            </div>

            <div className="mt-6 divide-y divide-[var(--line)] border border-[var(--line)] bg-[var(--surface-elevated)]">
              {PROFILE.credentials.map((item) => (
                <div key={item.code} className="p-5 grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-3 font-mono-spec text-xs text-[var(--ink-faint)] space-y-1">
                    <div className="text-[var(--ink)] font-medium">{item.code}</div>
                    <div>{item.period}</div>
                  </div>
                  <div className="sm:col-span-9">
                    <h3 className="font-serif-display text-xl font-medium text-[var(--ink)]">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs font-mono-spec text-[var(--ink-muted)]">
                      {item.organization}
                    </p>
                    <ul className="mt-3 space-y-1.5 text-sm text-[var(--ink-muted)] list-disc list-inside">
                      {item.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 04 CONTACT & FOOTER */}
          <section id="contact" className="scroll-mt-24 pt-4">
            <div className="border border-[var(--line)] bg-[var(--surface-elevated)] p-6 sm:p-8 blueprint-grid">
              <p className="font-mono-spec text-xs text-[var(--ink-faint)]">
                SECTION 04 / CORRESPONDENCE
              </p>
              <h2 className="mt-2 font-serif-display text-3xl font-medium text-[var(--ink)]">
                Let&apos;s build something dependable.
              </h2>
              <p className="mt-2 text-sm text-[var(--ink-muted)] max-w-xl">
                Reach out directly via email or connect on GitHub and LinkedIn.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${PROFILE.links.email}`}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-mono-spec bg-[var(--ink)] text-[var(--surface)] border border-[var(--ink)] hover:opacity-90"
                >
                  {PROFILE.links.email}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href={PROFILE.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono-spec border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink)]"
                >
                  GitHub <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href={PROFILE.links.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono-spec border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink)]"
                >
                  LinkedIn <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <footer className="mt-8 pt-5 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-3 font-mono-spec text-xs text-[var(--ink-faint)]">
              <span>
                {PROFILE.docId} · {PROFILE.name}
              </span>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 text-[var(--ink-faint)] hover:text-[var(--ink)] transition-colors"
              >
                <Lock className="w-3 h-3" />
                Admin
              </Link>
            </footer>
          </section>
        </div>
      </main>
    </div>
  );
}
