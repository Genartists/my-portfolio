import { useState } from 'react';
import useSWR from 'swr';
import { Layers, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getProjects } from '../api/portfolioAPI';
import { OsLayout } from '../components/OsLayout';
import { ProjectBroadsheetCard } from '../components/ProjectBroadsheetCard';
import { TypingText } from '../components/TypingText';
import type { ProjectStatus } from '../types/project';

type PublicFilter = 'all' | Exclude<ProjectStatus, 'archived'>;

export function ProjectsPage() {
  const [statusFilter, setStatusFilter] = useState<PublicFilter>('all');
  const [selectedTech, setSelectedTech] = useState<string | null>(null);

  const {
    data: projects,
    error,
    isLoading,
    mutate,
  } = useSWR('public-projects', getProjects, {
    revalidateOnFocus: false,
  });

  const allProjects = projects ?? [];
  const counts = {
    all: allProjects.length,
    completed: allProjects.filter((p) => p.status === 'completed').length,
    ongoing: allProjects.filter((p) => p.status === 'ongoing').length,
  };

  const allTechTags = Array.from(
    new Set(allProjects.flatMap((p) => p.techStack))
  ).sort((a, b) => a.localeCompare(b));

  const filteredProjects = allProjects.filter((project) => {
    if (statusFilter !== 'all' && project.status !== statusFilter) return false;
    if (selectedTech && !project.techStack.includes(selectedTech)) return false;
    return true;
  });

  const objectCountLabel = `${filteredProjects.length} ${
    filteredProjects.length === 1 ? 'OBJECT' : 'OBJECTS'
  } · READY`;

  return (
    <OsLayout
      activePathLabel="C:\PORTFOLIO\PROJECTS.DIR"
      activeWindowLabel="PROJECTS.DIR"
      statusRight={
        <span>
          {objectCountLabel} · FILTER: {statusFilter.toUpperCase()}
          {selectedTech ? ` · ${selectedTech}` : ''}
        </span>
      }
    >
      <div className="space-y-5 flex-1 flex flex-col">
        {/* Top Header + Horizontal Filter Bar (Reference-inspired inside Pixel OS inset canvas) */}
        <div className="pb-4 border-b-2 border-dashed border-[var(--line)] space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono-spec text-xs font-bold uppercase text-[var(--accent)]">
                &gt; SELECTED WORK
              </p>
              <h1 className="mt-1 font-pixel text-2xl sm:text-3xl text-[var(--ink)]">
                <TypingText
                  phrases={['Projects Directory']}
                  loop={false}
                  typeSpeedMs={26}
                  hideCursorOnDone
                  reserveSpace
                />
              </h1>
            </div>
            <p className="text-xs font-mono-spec font-bold text-[var(--ink-muted)]">
              {objectCountLabel}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Status Filter Pills */}
            <div
              className="flex flex-wrap items-center gap-1.5 font-mono-spec text-xs"
              role="group"
              aria-label="Filter projects by status"
            >
              {(['all', 'completed', 'ongoing'] as PublicFilter[]).map((filter) => {
                const active = statusFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setStatusFilter(filter)}
                    className={`px-3 py-1 uppercase font-bold ${
                      active ? 'os-btn-primary' : 'os-btn'
                    }`}
                  >
                    {filter} ({counts[filter]})
                  </button>
                );
              })}
            </div>

            {/* Dynamic Tech Stack Chips */}
            {allTechTags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 font-mono-spec text-[11px]">
                <span className="inline-flex items-center gap-1 font-bold text-[var(--ink-faint)] mr-1">
                  <Layers className="w-3.5 h-3.5" />
                  STACK:
                </span>
                {allTechTags.map((tag) => {
                  const active = selectedTech === tag;
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() =>
                        setSelectedTech((prev) => (prev === tag ? null : tag))
                      }
                      className={`px-2 py-1 font-bold border-2 border-[var(--os-border)] cursor-pointer ${
                        active
                          ? 'bg-[var(--os-titlebar)] text-[var(--os-titlebar-ink)]'
                          : 'bg-[var(--os-card)] text-[var(--ink)] hover:bg-[var(--os-chrome)]'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
                {selectedTech && (
                  <button
                    type="button"
                    onClick={() => setSelectedTech(null)}
                    className="px-2 py-1 font-bold underline text-[var(--accent)] cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 3-Column Widescreen Project Cartridge Grid */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5" aria-busy="true">
            {[0, 1, 2].map((n) => (
              <div
                key={n}
                className="h-72 bg-[var(--os-card)] border-2 border-[var(--os-border)] animate-pulse"
              />
            ))}
          </div>
        )}

        {error && !isLoading && (
          <div className="border-2 border-rose-700 bg-rose-100 dark:bg-rose-950/50 p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono-spec text-xs font-bold text-rose-900 dark:text-rose-200">
                ERR_DRIVE_UNREACHABLE
              </p>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
                Could not load projects from the Express API. Make sure the backend server is running.
              </p>
            </div>
            <button
              type="button"
              onClick={() => mutate()}
              className="os-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-spec font-bold"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              RETRY
            </button>
          </div>
        )}

        {!isLoading && !error && allProjects.length === 0 && (
          <div className="bg-[var(--os-card)] border-2 border-dashed border-[var(--os-border)] p-10 text-center">
            <p className="font-mono-spec text-xs font-bold text-[var(--ink-faint)]">
              DIRECTORY EMPTY (0 FILES)
            </p>
            <h2 className="mt-2 font-pixel text-xl text-[var(--ink)]">
              No projects uploaded yet
            </h2>
            <p className="mt-2 text-sm text-[var(--ink-muted)] max-w-md mx-auto">
              Launch ADMIN.EXE to create your first project entry and publish it to this directory.
            </p>
            <Link
              to="/admin"
              className="mt-4 os-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono-spec font-bold"
            >
              LAUNCH ADMIN.EXE →
            </Link>
          </div>
        )}

        {!isLoading &&
          !error &&
          allProjects.length > 0 &&
          filteredProjects.length === 0 && (
            <div className="bg-[var(--os-card)] border-2 border-[var(--os-border)] p-8 text-center space-y-3">
              <p className="text-sm text-[var(--ink-muted)]">
                No projects match the current status and stack filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
                  setSelectedTech(null);
                }}
                className="os-btn px-3 py-1.5 text-xs font-mono-spec font-bold"
              >
                RESET FILTERS
              </button>
            </div>
          )}

        {!isLoading && !error && filteredProjects.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredProjects.map((project, idx) => (
              <ProjectBroadsheetCard
                key={project.id}
                project={project}
                index={idx}
                stacked
              />
            ))}
          </div>
        )}
      </div>
    </OsLayout>
  );
}
