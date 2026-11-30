import { ArrowUpRight, FolderOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Project } from '../types/project';
import { ProjectMedia } from './ProjectMedia';
import { StatusBadge } from './StatusBadge';

interface ProjectBroadsheetCardProps {
  project: Project;
  index: number;
  previewMode?: boolean;
  stacked?: boolean;
}

export function ProjectBroadsheetCard({
  project,
  index,
  previewMode = false,
  stacked = false,
}: ProjectBroadsheetCardProps) {
  const indexLabel = String(index + 1).padStart(2, '0');

  return (
    <article
      style={previewMode ? undefined : { animationDelay: `${Math.min(index, 8) * 45}ms` }}
      className={`bg-[var(--os-card)] border-2 border-[var(--os-border)] shadow-[3px_3px_0_var(--os-shadow)] flex flex-col h-full ${
        previewMode ? '' : 'group os-card-interactive os-animate-card'
      }`}
    >
      {/* File Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-b-2 border-[var(--os-border)] bg-[var(--os-titlebar)] text-[var(--os-titlebar-ink)]">
        <div className="flex items-center gap-2 font-mono-spec text-xs font-bold text-[var(--os-titlebar-ink)]">
          <FolderOpen className="w-3.5 h-3.5 text-emerald-200 dark:text-emerald-300" />
          <span>[DIR] PRJ_{indexLabel}</span>
          <span className="text-white/75 font-normal">
            ({project.mediaType.toUpperCase()})
          </span>
        </div>
        <StatusBadge status={project.status} />
      </div>

      {/* Body */}
      <div
        className={
          stacked
            ? 'flex-1 flex flex-col gap-4 p-4'
            : 'flex-1 grid grid-cols-1 md:grid-cols-12 gap-4 p-4'
        }
      >
        <div className={stacked ? '' : 'md:col-span-5'}>
          {previewMode ? (
            <ProjectMedia
              mediaUrl={project.mediaUrl}
              mediaType={project.mediaType}
              projectName={project.projectName}
            />
          ) : (
            <Link
              to={`/projects/${project.id}`}
              className="relative block focus:outline-none overflow-hidden"
            >
              <ProjectMedia
                mediaUrl={project.mediaUrl}
                mediaType={project.mediaType}
                projectName={project.projectName}
              />
              <div
                aria-hidden="true"
                className="os-media-overlay absolute inset-0 bg-[var(--os-titlebar)]/85 text-[var(--os-titlebar-ink)] flex items-center justify-center font-mono-spec text-xs font-bold tracking-wider"
              >
                [ OPEN SPEC.TXT → ]
              </div>
            </Link>
          )}
        </div>

        <div
          className={
            stacked
              ? 'flex-1 flex flex-col justify-between gap-3.5'
              : 'md:col-span-7 flex flex-col justify-between gap-3.5'
          }
        >
          <div>
            {previewMode ? (
              <h3 className="font-pixel text-lg leading-snug text-[var(--ink)]">
                {project.projectName || 'Untitled Project'}
              </h3>
            ) : (
              <Link
                to={`/projects/${project.id}`}
                className="inline-block font-pixel text-lg leading-snug text-[var(--ink)] group-hover:text-[var(--accent)]"
              >
                {project.projectName}
              </Link>
            )}

            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)] line-clamp-3 whitespace-pre-line">
              {project.description || 'Project description preview will appear here.'}
            </p>
          </div>

          <div className="space-y-3">
            {project.techStack.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-0.5 text-[11px] font-mono-spec font-medium border border-[var(--os-border)] bg-[var(--os-well)] text-[var(--ink)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}

            <div className="pt-3 border-t-2 border-dashed border-[var(--line)] flex flex-wrap items-center justify-between gap-2.5">
              {previewMode ? (
                <span className="os-btn-primary px-3 py-1 text-xs font-mono-spec font-bold inline-flex items-center gap-1">
                  OPEN SPEC.TXT →
                </span>
              ) : (
                <Link
                  to={`/projects/${project.id}`}
                  className="os-btn-primary px-3 py-1 text-xs font-mono-spec font-bold inline-flex items-center gap-1"
                >
                  <span>OPEN SPEC.TXT</span>
                  <span className="os-arrow-nudge">→</span>
                </Link>
              )}

              {project.repoUrl &&
                (previewMode ? (
                  <span className="os-btn px-2.5 py-1 text-xs font-mono-spec font-bold inline-flex items-center gap-1">
                    REPO <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                ) : (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="os-btn px-2.5 py-1 text-xs font-mono-spec font-bold inline-flex items-center gap-1"
                  >
                    REPO <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                ))}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
