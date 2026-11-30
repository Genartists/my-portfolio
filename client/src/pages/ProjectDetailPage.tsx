import useSWR from 'swr';
import { ArrowLeft, ArrowUpRight, Layers, Tag } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { getProjectById } from '../api/portfolioAPI';
import { ProjectMedia } from '../components/ProjectMedia';
import { StatusBadge } from '../components/StatusBadge';
import { ThemeToggle } from '../components/ThemeToggle';
import { PROFILE } from '../config/profile';
import { useTheme } from '../hooks/useTheme';

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { theme, toggleTheme } = useTheme();

  const {
    data: project,
    error,
    isLoading,
  } = useSWR(id ? ['public-project', id] : null, () => getProjectById(id!), {
    revalidateOnFocus: false,
  });

  return (
    <div className="min-h-screen bg-[var(--surface)] text-[var(--ink)]">
      {/* Top spec navigation bar */}
      <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-14 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-mono-spec text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Broadsheet
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline font-mono-spec text-xs text-[var(--ink-faint)]">
              SPEC / PRJ-{id?.padStart(2, '0')}
            </span>
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 sm:px-8 py-10">
        {isLoading && (
          <div className="space-y-6" aria-busy="true">
            <div className="h-10 w-2/3 bg-[var(--surface-elevated)] border border-[var(--line)] animate-pulse" />
            <div className="aspect-video w-full bg-[var(--surface-elevated)] border border-[var(--line)] animate-pulse" />
          </div>
        )}

        {error && !isLoading && (
          <div className="border border-[var(--line)] bg-[var(--surface-elevated)] p-10 text-center">
            <p className="font-mono-spec text-xs uppercase tracking-widest text-[var(--ink-faint)]">
              404 / SPEC NOT FOUND
            </p>
            <h1 className="mt-2 font-serif-display text-3xl text-[var(--ink)]">
              Project could not be found
            </h1>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">
              This project may have been archived or removed.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex items-center gap-2 px-4 py-2 text-xs font-mono-spec bg-[var(--ink)] text-[var(--surface)] border border-[var(--ink)]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Return to Portfolio
            </Link>
          </div>
        )}

        {project && !isLoading && (
          <article className="space-y-8">
            {/* Spec header */}
            <div className="pb-6 border-b border-[var(--line)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 font-mono-spec text-xs text-[var(--ink-faint)]">
                  <span>{PROFILE.docId}</span>
                  <span>/</span>
                  <span className="text-[var(--ink)]">PROJECT #{project.id}</span>
                </div>
                <StatusBadge status={project.status} />
              </div>

              <h1 className="mt-4 font-serif-display text-4xl sm:text-5xl font-medium tracking-tight text-[var(--ink)]">
                {project.projectName}
              </h1>

              {project.repoUrl && (
                <div className="mt-5">
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono-spec bg-[var(--ink)] text-[var(--surface)] border border-[var(--ink)] hover:opacity-90"
                  >
                    View Repository
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>

            {/* Large media frame */}
            <div className="p-3 border border-[var(--line)] bg-[var(--surface-elevated)]">
              <ProjectMedia
                mediaUrl={project.mediaUrl}
                mediaType={project.mediaType}
                projectName={project.projectName}
                aspectClass="aspect-video"
                interactiveVideo
              />
            </div>

            {/* Description + Technical Metadata sidebar */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8 border border-[var(--line)] bg-[var(--surface-elevated)] p-6 sm:p-8">
                <p className="font-mono-spec text-xs uppercase tracking-widest text-[var(--ink-faint)] pb-3 border-b border-[var(--line)]">
                  01 / OVERVIEW &amp; ARCHITECTURE NOTES
                </p>
                <div className="mt-5 text-base leading-relaxed text-[var(--ink-muted)] whitespace-pre-line">
                  {project.description}
                </div>
              </div>

              <aside className="lg:col-span-4 space-y-5">
                <div className="border border-[var(--line)] bg-[var(--surface-elevated)] p-5">
                  <div className="flex items-center gap-2 font-mono-spec text-xs uppercase tracking-wider text-[var(--ink-faint)] pb-3 border-b border-[var(--line)]">
                    <Layers className="w-3.5 h-3.5" />
                    Tech Stack
                  </div>
                  {project.techStack.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="px-2.5 py-1 text-xs font-mono-spec border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 text-xs text-[var(--ink-faint)]">No stack tags listed.</p>
                  )}
                </div>

                <div className="border border-[var(--line)] bg-[var(--surface-elevated)] p-5 space-y-3 font-mono-spec text-xs">
                  <div className="flex items-center gap-2 uppercase tracking-wider text-[var(--ink-faint)] pb-2 border-b border-[var(--line)]">
                    <Tag className="w-3.5 h-3.5" />
                    Spec Metadata
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--ink-faint)]">Record ID</span>
                    <span>#{project.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--ink-faint)]">Lifecycle</span>
                    <span className="uppercase">{project.status}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--ink-faint)]">Media Format</span>
                    <span className="uppercase">{project.mediaType}</span>
                  </div>
                </div>
              </aside>
            </div>
          </article>
        )}
      </main>
    </div>
  );
}
