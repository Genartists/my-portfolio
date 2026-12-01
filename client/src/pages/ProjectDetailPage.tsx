import useSWR from 'swr';
import { ArrowLeft, ArrowUpRight, Layers, Tag } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { getProjectById } from '../api/portfolioAPI';
import { OsLayout } from '../components/OsLayout';
import { ProjectMedia } from '../components/ProjectMedia';
import { StatusBadge } from '../components/StatusBadge';
import { TypingText } from '../components/TypingText';
import { OS_DOC_ID } from '../config/navigation';
import { useProfile } from '../hooks/useProfile';

export function ProjectDetailPage() {
  const { profile } = useProfile();
  const { id } = useParams<{ id: string }>();
  const paddedId = (id ?? '00').padStart(2, '0');
  const filePath = `C:\\PORTFOLIO\\PROJECTS\\PRJ_${paddedId}\\SPEC.TXT`;

  const {
    data: project,
    error,
    isLoading,
  } = useSWR(id ? ['public-project', id] : null, () => getProjectById(id!), {
    revalidateOnFocus: false,
  });

  return (
    <OsLayout
      activePathLabel={filePath}
      activeWindowLabel={`PRJ_${paddedId}.TXT`}
      titleRightSlot={project ? <StatusBadge status={project.status} /> : undefined}
      statusRight={
        <span>
          {project
            ? `RECORD #${project.id} · ${project.mediaType.toUpperCase()}`
            : (profile?.docId ?? OS_DOC_ID)}
        </span>
      }
    >
      <div className="space-y-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/projects"
            className="os-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-spec font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Projects
          </Link>

          {project?.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="os-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-mono-spec font-bold"
            >
              View Repository
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        {isLoading && (
          <div className="space-y-4" aria-busy="true">
            <div className="h-10 w-2/3 bg-[var(--os-card)] border-2 border-[var(--os-border)] animate-pulse" />
            <div className="aspect-video w-full bg-[var(--os-card)] border-2 border-[var(--os-border)] animate-pulse" />
          </div>
        )}

        {error && !isLoading && (
          <div className="bg-[var(--os-card)] border-2 border-[var(--os-border)] shadow-[4px_4px_0_var(--os-shadow)] p-10 text-center">
            <p className="font-mono-spec text-xs font-bold uppercase tracking-widest text-rose-700 dark:text-rose-300">
              ERR_404 // FILE NOT FOUND
            </p>
            <h1 className="mt-2 font-pixel text-2xl sm:text-3xl text-[var(--ink)]">
              Project spec could not be opened
            </h1>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">
              This file may have been archived or removed from the directory.
            </p>
            <Link
              to="/projects"
              className="mt-6 os-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-mono-spec font-bold"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Return to Projects
            </Link>
          </div>
        )}

        {project && !isLoading && (
          <article className="space-y-6">
            <div className="pb-4 border-b-2 border-dashed border-[var(--line)]">
              <p className="font-mono-spec text-xs font-bold text-[var(--accent)]">
                &gt; PROJECT #{project.id}
              </p>
              <h1 className="mt-1.5 font-pixel text-2xl sm:text-4xl leading-tight text-[var(--ink)]">
                <TypingText
                  key={project.id}
                  phrases={[project.projectName]}
                  loop={false}
                  typeSpeedMs={26}
                  hideCursorOnDone
                  reserveSpace
                />
              </h1>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Left 8 cols: Media Viewer + Description */}
              <div className="xl:col-span-8 space-y-5">
                <div className="p-2.5 bg-[var(--os-chrome)] border-2 border-[var(--os-border)] shadow-[3px_3px_0_var(--os-shadow)]">
                  <ProjectMedia
                    mediaUrl={project.mediaUrl}
                    mediaType={project.mediaType}
                    projectName={project.projectName}
                    aspectClass="aspect-video"
                    interactiveVideo
                  />
                </div>

                <div className="bg-[var(--os-card)] border-2 border-[var(--os-border)] shadow-[3px_3px_0_var(--os-shadow)] flex flex-col">
                  <div className="px-3.5 py-2 border-b-2 border-[var(--os-border)] bg-[var(--os-titlebar)] text-[var(--os-titlebar-ink)] font-mono-spec text-xs font-bold uppercase tracking-wider">
                    01 // OVERVIEW &amp; NOTES
                  </div>
                  <div className="p-5 text-sm sm:text-base leading-relaxed text-[var(--ink-muted)] whitespace-pre-line">
                    {project.description}
                  </div>
                </div>
              </div>

              {/* Right 4 cols: Tech Stack + Metadata */}
              <aside className="xl:col-span-4 space-y-5">
                <div className="bg-[var(--os-card)] border-2 border-[var(--os-border)] shadow-[3px_3px_0_var(--os-shadow)] flex flex-col">
                  <div className="px-3.5 py-2 border-b-2 border-[var(--os-border)] bg-[var(--os-titlebar)] text-[var(--os-titlebar-ink)] flex items-center gap-2 font-mono-spec text-xs font-bold uppercase">
                    <Layers className="w-3.5 h-3.5 text-emerald-200 dark:text-emerald-300" />
                    TECH STACK
                  </div>
                  <div className="p-4">
                    {project.techStack.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {project.techStack.map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 text-xs font-mono-spec font-medium border border-[var(--os-border)] bg-[var(--os-well)] text-[var(--ink)]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[var(--ink-faint)]">No stack tags listed.</p>
                    )}
                  </div>
                </div>

                <div className="bg-[var(--os-card)] border-2 border-[var(--os-border)] shadow-[3px_3px_0_var(--os-shadow)] flex flex-col font-mono-spec text-xs">
                  <div className="px-3.5 py-2 border-b-2 border-[var(--os-border)] bg-[var(--os-titlebar)] text-[var(--os-titlebar-ink)] flex items-center gap-2 font-bold uppercase">
                    <Tag className="w-3.5 h-3.5 text-emerald-200 dark:text-emerald-300" />
                    FILE METADATA
                  </div>
                  <div className="p-4 space-y-2.5">
                    <div className="flex justify-between">
                      <span className="text-[var(--ink-faint)]">RECORD ID</span>
                      <span className="font-bold">#{project.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--ink-faint)]">STATUS</span>
                      <span className="font-bold uppercase">{project.status}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--ink-faint)]">FORMAT</span>
                      <span className="font-bold uppercase">{project.mediaType}</span>
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          </article>
        )}
      </div>
    </OsLayout>
  );
}
