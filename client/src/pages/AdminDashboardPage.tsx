import { useState } from 'react';
import useSWR from 'swr';
import {
  ArrowUpRight,
  FolderOpen,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserCog,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import {
  createProject,
  deleteProject,
  getAllProjects,
  logout,
  updateProject,
} from '../api/adminAPI';
import { AdminProfileEditor } from '../components/AdminProfileEditor';
import { AdminProjectDrawer } from '../components/AdminProjectDrawer';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';
import { OsWindow } from '../components/OsWindow';
import { ProjectMedia } from '../components/ProjectMedia';
import { StatusBadge } from '../components/StatusBadge';
import { ThemeToggle } from '../components/ThemeToggle';
import { TypingText } from '../components/TypingText';
import { useTheme } from '../hooks/useTheme';
import type { Project, ProjectPayload, ProjectStatus } from '../types/project';

type StatusFilter = 'all' | ProjectStatus;
type AdminSection = 'projects' | 'profile';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [activeSection, setActiveSection] = useState<AdminSection>('projects');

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
    <div className="min-h-screen os-desktop-bg text-[var(--ink)] flex flex-col">
      {/* OS Top Menu Bar */}
      <header className="sticky top-0 z-20 bg-[var(--os-chrome)] border-b-2 border-[var(--os-border)] shadow-[0_2px_0_var(--os-shadow)]">
        <div className="max-w-6xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-pixel text-sm font-bold text-[var(--ink)]">
              PORTFOLIO_OS // ADMIN
            </span>
            <Link
              to="/"
              className="os-btn hidden sm:inline-flex items-center gap-1 px-2.5 py-1 text-xs font-mono-spec font-bold"
            >
              Public Desktop
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
            <button
              type="button"
              onClick={handleSignOut}
              className="os-btn inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono-spec font-bold"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-7">
        <OsWindow
          title="C:\PORTFOLIO\ADMIN.EXE"
          footer={
            <>
              <span>
                {activeSection === 'projects'
                  ? `${filtered.length} SHOWN / ${counts.all} TOTAL`
                  : 'PROFILE.CFG · 4 SECTIONS READY'}
              </span>
              <span>WRITE ACCESS ENABLED</span>
            </>
          }
        >
          <div className="space-y-6">
            {/* Admin Workspace Mode Switcher: Modify Projects vs Modify Profile */}
            <div
              className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b-2 border-[var(--os-border)]"
              role="tablist"
              aria-label="Admin workspace sections"
            >
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeSection === 'projects'}
                  onClick={() => setActiveSection('projects')}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-mono-spec font-bold uppercase ${
                    activeSection === 'projects' ? 'os-btn-primary' : 'os-btn'
                  }`}
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  Modify Projects
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeSection === 'profile'}
                  onClick={() => setActiveSection('profile')}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-mono-spec font-bold uppercase ${
                    activeSection === 'profile' ? 'os-btn-primary' : 'os-btn'
                  }`}
                >
                  <UserCog className="w-3.5 h-3.5" />
                  Modify Profile
                </button>
              </div>

              <span className="font-mono-spec text-[11px] font-bold text-[var(--ink-faint)]">
                {activeSection === 'projects'
                  ? 'MODULE: PROJECTS.DIR'
                  : 'MODULE: PROFILE.CFG'}
              </span>
            </div>

            {activeSection === 'profile' ? (
              <AdminProfileEditor />
            ) : (
              <>
                {/* Header & Primary Action */}
                <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b-2 border-dashed border-[var(--line)]">
              <div>
                <p className="font-mono-spec text-xs font-bold uppercase text-[var(--accent)]">
                  &gt; CONTENT MANAGER
                </p>
                <h1 className="mt-1 font-pixel text-2xl sm:text-3xl text-[var(--ink)]">
                  <TypingText
                    phrases={['Portfolio Projects']}
                    loop={false}
                    typeSpeedMs={26}
                    hideCursorOnDone
                    reserveSpace
                  />
                </h1>
              </div>

              <button
                type="button"
                onClick={handleOpenCreate}
                className="os-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-mono-spec font-bold uppercase"
              >
                <Plus className="w-4 h-4" />
                New Project
              </button>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(
                [
                  { key: 'all', label: 'TOTAL RECORDS', value: counts.all },
                  { key: 'completed', label: 'COMPLETED', value: counts.completed },
                  { key: 'ongoing', label: 'ONGOING', value: counts.ongoing },
                  { key: 'archived', label: 'ARCHIVED (HIDDEN)', value: counts.archived },
                ] as const
              ).map((stat) => (
                <div
                  key={stat.key}
                  className="bg-[var(--os-card)] border-2 border-[var(--os-border)] px-3.5 py-3"
                >
                  <div className="font-mono-spec text-[11px] font-bold text-[var(--ink-faint)]">
                    {stat.label}
                  </div>
                  <div className="mt-1 font-pixel text-2xl text-[var(--ink)]">
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Filters & Search */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className="flex flex-wrap items-center gap-1.5 font-mono-spec text-xs"
                role="group"
                aria-label="Filter projects by status"
              >
                {(['all', 'completed', 'ongoing', 'archived'] as StatusFilter[]).map((tab) => {
                  const active = statusFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setStatusFilter(tab)}
                      className={`px-3 py-1.5 uppercase font-bold ${
                        active ? 'os-btn-primary' : 'os-btn'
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
                  className="w-full pl-8 pr-3 py-1.5 text-xs font-mono-spec bg-[var(--os-card)] border-2 border-[var(--os-border)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                />
              </div>
            </div>

            {/* Error State */}
            {error && !isLoading && (
              <div className="border-2 border-rose-700 bg-rose-100 dark:bg-rose-950/60 p-4 flex items-center justify-between gap-4">
                <span className="font-mono-spec text-xs font-bold text-rose-900 dark:text-rose-200">
                  Failed to load projects from the admin API.
                </span>
                <button
                  type="button"
                  onClick={() => mutate()}
                  className="os-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-spec font-bold"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Retry
                </button>
              </div>
            )}

            {/* Table */}
            <div className="bg-[var(--os-card)] border-2 border-[var(--os-border)] overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-[var(--os-border)] bg-[var(--os-titlebar)] font-mono-spec text-[11px] font-bold uppercase tracking-wider text-[var(--os-titlebar-ink)]">
                    <th className="py-3 px-4 w-28">Preview</th>
                    <th className="py-3 px-4">Project</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 hidden md:table-cell">Tech Stack</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-[var(--line)]">
                  {isLoading && (
                    <tr>
                      <td colSpan={5} className="py-10 text-center font-mono-spec text-xs font-bold text-[var(--ink-faint)]">
                        LOADING RECORDS...
                      </td>
                    </tr>
                  )}

                  {!isLoading && !error && filtered.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-12 text-center">
                        <p className="font-pixel text-lg text-[var(--ink)]">
                          {allProjects.length === 0
                            ? 'No projects created yet'
                            : 'No matching records'}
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
                        className="hover:bg-[var(--os-well)]/60"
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
                            <span className="font-mono-spec text-[11px] font-bold text-[var(--ink-faint)]">
                              #{project.id}
                            </span>
                            <span className="font-pixel text-base text-[var(--ink)]">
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
                              className="mt-1.5 inline-flex items-center gap-1 font-mono-spec text-[11px] font-bold text-[var(--accent)] hover:underline"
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
                                className="px-2 py-0.5 text-[11px] font-mono-spec font-medium border border-[var(--os-border)] bg-[var(--os-well)] text-[var(--ink)]"
                              >
                                {tech}
                              </span>
                            ))}
                            {project.techStack.length > 4 && (
                              <span className="px-1.5 py-0.5 text-[11px] font-mono-spec font-bold text-[var(--ink-faint)]">
                                +{project.techStack.length - 4}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(project)}
                              className="os-btn inline-flex items-center gap-1 px-2.5 py-1 text-xs font-mono-spec font-bold"
                            >
                              <Pencil className="w-3 h-3" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingProject(project)}
                              aria-label={`Delete ${project.projectName}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-mono-spec font-bold border-2 border-[var(--os-border)] bg-rose-100 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200 shadow-[2px_2px_0_var(--os-shadow)] hover:bg-rose-200 dark:hover:bg-rose-900/70 cursor-pointer"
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
              </>
            )}
          </div>
        </OsWindow>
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
