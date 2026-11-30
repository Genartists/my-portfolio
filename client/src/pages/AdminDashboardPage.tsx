import { useState } from 'react';
import useSWR from 'swr';
import {
  ArrowUpRight,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import {
  createProject,
  deleteProject,
  getAllProjects,
  logout,
  updateProject,
} from '../api/adminAPI';
import { AdminProjectDrawer } from '../components/AdminProjectDrawer';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';
import { ProjectMedia } from '../components/ProjectMedia';
import { StatusBadge } from '../components/StatusBadge';
import { ThemeToggle } from '../components/ThemeToggle';
import { useTheme } from '../hooks/useTheme';
import type { Project, ProjectPayload, ProjectStatus } from '../types/project';

type StatusFilter = 'all' | ProjectStatus;

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const {
    data: projects,
    error,
    isLoading,
    mutate,
  } = useSWR('admin-projects', getAllProjects, {
    revalidateOnFocus: false,
  });

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const allProjects = projects ?? [];
  const counts = {
    all: allProjects.length,
    completed: allProjects.filter((p) => p.status === 'completed').length,
    ongoing: allProjects.filter((p) => p.status === 'ongoing').length,
    archived: allProjects.filter((p) => p.status === 'archived').length,
  };

  const filtered = allProjects.filter((project) => {
    if (statusFilter !== 'all' && project.status !== statusFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.trim().toLowerCase();
    return (
      project.projectName.toLowerCase().includes(q) ||
      project.description.toLowerCase().includes(q) ||
      project.techStack.some((t) => t.toLowerCase().includes(q))
    );
  });

  const handleOpenCreate = () => {
    setEditingProject(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (project: Project) => {
    setEditingProject(project);
    setDrawerOpen(true);
  };

  const handleSave = async (payload: ProjectPayload) => {
    if (editingProject) {
      await updateProject(editingProject.id, payload);
    } else {
      await createProject(payload);
    }
    await mutate();
  };

  const handleConfirmDelete = async () => {
    if (!deletingProject) return;
    setIsDeleting(true);
    try {
      await deleteProject(deletingProject.id);
      setDeletingProject(null);
      await mutate();
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSignOut = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[var(--surface)] text-[var(--ink)]">
      {/* Admin top navigation */}
      <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-mono-spec text-xs font-semibold tracking-wider text-[var(--ink)]">
              ADMIN // WORKSPACE
            </span>
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1 text-xs font-mono-spec text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              Public Broadsheet
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono-spec border border-[var(--line-strong)] bg-[var(--surface-elevated)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-8 space-y-6">
        {/* Heading + primary action */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono-spec text-xs uppercase tracking-widest text-[var(--ink-faint)]">
              CONTENT MANAGEMENT
            </p>
            <h1 className="mt-1 font-serif-display text-3xl sm:text-4xl font-medium text-[var(--ink)]">
              Portfolio Projects
            </h1>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-mono-spec uppercase tracking-wider bg-[var(--ink)] text-[var(--surface)] border border-[var(--ink)] hover:opacity-90 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Project
          </button>
        </div>

        {/* Summary stats strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border border-[var(--line)] bg-[var(--surface-elevated)] divide-y sm:divide-y-0 divide-x divide-[var(--line)]">
          {(
            [
              { key: 'all', label: 'TOTAL RECORDS', value: counts.all },
              { key: 'completed', label: 'COMPLETED', value: counts.completed },
              { key: 'ongoing', label: 'ONGOING', value: counts.ongoing },
              { key: 'archived', label: 'ARCHIVED (HIDDEN)', value: counts.archived },
            ] as const
          ).map((stat) => (
            <div key={stat.key} className="px-4 py-3.5">
              <div className="font-mono-spec text-[11px] text-[var(--ink-faint)]">
                {stat.label}
              </div>
              <div className="mt-1 font-mono-spec text-2xl font-medium text-[var(--ink)]">
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {/* Filter & search bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 font-mono-spec text-xs" role="group" aria-label="Filter projects by status">
            {(['all', 'completed', 'ongoing', 'archived'] as StatusFilter[]).map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1.5 uppercase border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--ink)] text-[var(--surface)] border-[var(--ink)]'
                      : 'border-[var(--line)] bg-[var(--surface-elevated)] text-[var(--ink-muted)] hover:border-[var(--line-strong)]'
                  }`}
                >
                  {tab} ({counts[tab]})
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-faint)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name or stack..."
              className="w-full pl-8 pr-3 py-1.5 text-xs font-mono-spec border border-[var(--line-strong)] bg-[var(--surface-elevated)] text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        {/* Error state */}
        {error && !isLoading && (
          <div className="border border-rose-500/40 bg-rose-500/10 p-4 flex items-center justify-between gap-4">
            <span className="font-mono-spec text-xs text-rose-700 dark:text-rose-300">
              Failed to load projects from the admin API.
            </span>
            <button
              type="button"
              onClick={() => mutate()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-spec border border-[var(--line-strong)] bg-[var(--surface-elevated)] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        )}

        {/* Table / List View */}
        <div className="border border-[var(--line)] bg-[var(--surface-elevated)] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--line)] bg-[var(--surface-subtle)]/60 font-mono-spec text-[11px] uppercase tracking-wider text-[var(--ink-faint)]">
                <th className="py-3 px-4 w-28">Preview</th>
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 hidden md:table-cell">Tech Stack</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {isLoading && (
                <tr>
                  <td colSpan={5} className="py-10 text-center font-mono-spec text-xs text-[var(--ink-faint)]">
                    LOADING PROJECTS...
                  </td>
                </tr>
              )}

              {!isLoading && !error && filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center">
                    <p className="font-serif-display text-xl text-[var(--ink)]">
                      {allProjects.length === 0
                        ? 'No projects created yet'
                        : 'No projects match the current filter'}
                    </p>
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">
                      {allProjects.length === 0
                        ? 'Click "New Project" above to add your first entry.'
                        : 'Try clearing your search or selecting "All".'}
                    </p>
                  </td>
                </tr>
              )}

              {!isLoading &&
                filtered.map((project) => (
                  <tr
                    key={project.id}
                    className="hover:bg-[var(--surface-subtle)]/35 transition-colors"
                  >
                    <td className="py-3.5 px-4 align-top">
                      <div className="w-24">
                        <ProjectMedia
                          mediaUrl={project.mediaUrl}
                          mediaType={project.mediaType}
                          projectName={project.projectName}
                          aspectClass="aspect-[16/10]"
                          compact
                        />
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-top max-w-md">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-spec text-[11px] text-[var(--ink-faint)]">
                          #{project.id}
                        </span>
                        <span className="font-serif-display text-lg font-medium text-[var(--ink)]">
                          {project.projectName}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--ink-muted)] line-clamp-2">
                        {project.description}
                      </p>
                      {project.repoUrl && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1.5 inline-flex items-center gap-1 font-mono-spec text-[11px] text-[var(--accent)] hover:underline"
                        >
                          Repository <ArrowUpRight className="w-3 h-3" />
                        </a>
                      )}
                    </td>

                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      <StatusBadge status={project.status} />
                    </td>

                    <td className="py-3.5 px-4 align-top hidden md:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {project.techStack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 text-[11px] font-mono-spec border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-muted)]"
                          >
                            {tech}
                          </span>
                        ))}
                        {project.techStack.length > 4 && (
                          <span className="px-1.5 py-0.5 text-[11px] font-mono-spec text-[var(--ink-faint)]">
                            +{project.techStack.length - 4}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(project)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-mono-spec border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingProject(project)}
                          aria-label={`Delete ${project.projectName}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-mono-spec border border-rose-500/40 bg-rose-500/5 text-rose-700 dark:text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </main>

      {drawerOpen && (
        <AdminProjectDrawer
          key={editingProject?.id ?? 'new'}
          editingProject={editingProject}
          onClose={() => setDrawerOpen(false)}
          onSubmit={handleSave}
        />
      )}

      <DeleteConfirmModal
        project={deletingProject}
        isDeleting={isDeleting}
        onCancel={() => setDeletingProject(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
