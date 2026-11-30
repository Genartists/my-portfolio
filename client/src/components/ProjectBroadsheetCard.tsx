import { ArrowUpRight, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Project } from '../types/project';
import { ProjectMedia } from './ProjectMedia';
import { StatusBadge } from './StatusBadge';

interface ProjectBroadsheetCardProps {
  project: Project;
  index: number;
  previewMode?: boolean;
}

export function ProjectBroadsheetCard({
  project,
  index,
  previewMode = false,
}: ProjectBroadsheetCardProps) {
  const indexLabel = String(index + 1).padStart(2, '0');

  return (
    <article className="group border border-[var(--line)] bg-[var(--surface-elevated)] transition-[border-color] hover:border-[var(--line-strong)]">
      {/* Top spec strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[var(--line)] bg-[var(--surface-subtle)]/60">
        <div className="flex items-center gap-2.5 font-mono-spec text-xs text-[var(--ink-faint)]">
          <span className="text-[var(--ink)] font-semibold">PRJ-{indexLabel}</span>
          <span>/</span>
          <span className="uppercase">{project.mediaType}</span>
        </div>
        <StatusBadge status={project.status} />
      </div>

      {/* Main editorial + media body */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 p-5">
        <div className="md:col-span-5">
          {previewMode ? (
            <ProjectMedia
              mediaUrl={project.mediaUrl}
              mediaType={project.mediaType}
              projectName={project.projectName}
            />
          ) : (
            <Link to={`/projects/${project.id}`} className="block focus:outline-none">
              <ProjectMedia
                mediaUrl={project.mediaUrl}
                mediaType={project.mediaType}
                projectName={project.projectName}
              />
            </Link>
          )}
        </div>

        <div className="md:col-span-7 flex flex-col justify-between gap-4">
          <div>
            {previewMode ? (
              <h3 className="font-serif-display text-2xl font-medium tracking-tight text-[var(--ink)]">
                {project.projectName || 'Untitled Project'}
              </h3>
            ) : (
              <Link
                to={`/projects/${project.id}`}
                className="inline-block font-serif-display text-2xl font-medium tracking-tight text-[var(--ink)] hover:text-[var(--accent)] transition-colors"
              >
                {project.projectName}
              </Link>
            )}

            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-muted)] line-clamp-4 whitespace-pre-line">
              {project.description || 'Project description preview will appear here.'}
            </p>
          </div>

          <div className="space-y-4">
            {project.techStack.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-0.5 text-[11px] font-mono-spec border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-3">
              {previewMode ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-mono-spec font-medium text-[var(--accent)]">
                  <FileText className="w-3.5 h-3.5" />
                  Inspect Spec →
                </span>
              ) : (
                <Link
                  to={`/projects/${project.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-mono-spec font-medium text-[var(--accent)] hover:underline underline-offset-4"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Inspect Spec →
                </Link>
              )}

              {project.repoUrl &&
                (previewMode ? (
                  <span className="inline-flex items-center gap-1 text-xs font-mono-spec text-[var(--ink-muted)]">
                    Repository <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                ) : (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-mono-spec text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
                  >
                    Repository <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                ))}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
