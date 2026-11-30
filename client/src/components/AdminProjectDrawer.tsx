import axios from 'axios';
import {
  Eye,
  EyeOff,
  Link as LinkIcon,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { uploadMedia } from '../api/adminAPI';
import type {
  MediaType,
  Project,
  ProjectPayload,
  ProjectStatus,
} from '../types/project';
import { ProjectBroadsheetCard } from './ProjectBroadsheetCard';

interface AdminProjectDrawerProps {
  editingProject: Project | null;
  onClose: () => void;
  onSubmit: (payload: ProjectPayload) => Promise<void>;
}

const STATUS_OPTIONS: ProjectStatus[] = ['completed', 'ongoing', 'archived'];

export function AdminProjectDrawer({
  editingProject,
  onClose,
  onSubmit,
}: AdminProjectDrawerProps) {
  const [projectName, setProjectName] = useState(editingProject?.projectName ?? '');
  const [description, setDescription] = useState(editingProject?.description ?? '');
  const [status, setStatus] = useState<ProjectStatus>(editingProject?.status ?? 'completed');
  const [techStack, setTechStack] = useState<string[]>(editingProject?.techStack ?? []);
  const [techInput, setTechInput] = useState('');
  const [repoUrl, setRepoUrl] = useState(editingProject?.repoUrl ?? '');
  const [mediaUrl, setMediaUrl] = useState(editingProject?.mediaUrl ?? '');
  const [mediaType, setMediaType] = useState<MediaType>(editingProject?.mediaType ?? 'image');
  const [mediaMode, setMediaMode] = useState<'upload' | 'url'>(
    editingProject?.mediaUrl && !editingProject.mediaUrl.startsWith('/uploads/')
      ? 'url'
      : 'upload'
  );
  const [showPreview, setShowPreview] = useState(true);

  const [isUploading, setIsUploading] = useState(false);
  const [uploadInfo, setUploadInfo] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape' && !isSaving && !isUploading) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSaving, isUploading, onClose]);

  const commitTechInput = () => {
    const tokens = techInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    if (tokens.length === 0) return;
    setTechStack((prev) => {
      const merged = [...prev];
      for (const token of tokens) {
        if (!merged.includes(token)) merged.push(token);
      }
      return merged;
    });
    setTechInput('');
  };

  const handleTechKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      commitTechInput();
    }
  };

  const removeTech = (item: string) => {
    setTechStack((prev) => prev.filter((t) => t !== item));
  };

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setUploadInfo(null);
    setIsUploading(true);

    try {
      const uploaded = await uploadMedia(file);
      setMediaUrl(uploaded.mediaUrl);
      setMediaType(uploaded.mediaType);
      setUploadInfo(`Uploaded ${uploaded.originalName}`);
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.error || 'Upload failed'
        : 'Upload failed';
      setError(message);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = projectName.trim();
    const trimmedDesc = description.trim();
    if (!trimmedName || !trimmedDesc) {
      setError('Project name and description are required.');
      return;
    }

    // Include any uncommitted text in techInput
    const pendingTags = techInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const finalStack = Array.from(new Set([...techStack, ...pendingTags]));

    setIsSaving(true);
    try {
      await onSubmit({
        projectName: trimmedName,
        description: trimmedDesc,
        techStack: finalStack,
        status,
        repoUrl: repoUrl.trim() || null,
        mediaUrl: mediaUrl.trim() || null,
        mediaType,
      });
      onClose();
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.error || 'Failed to save project'
        : 'Failed to save project';
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  const previewProject: Project = {
    id: editingProject?.id ?? 'preview',
    projectName: projectName.trim() || 'Untitled Project',
    description:
      description.trim() ||
      'Start typing a description to preview how your project renders on the Technical Broadsheet.',
    techStack:
      techStack.length > 0
        ? techStack
        : techInput
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
    status,
    repoUrl: repoUrl.trim() || null,
    mediaUrl: mediaUrl.trim() || null,
    mediaType,
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[1px] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      <div className="w-full max-w-2xl h-full bg-[var(--surface)] border-l border-[var(--line-strong)] flex flex-col shadow-2xl overflow-hidden">
        {/* Drawer header */}
        <div className="px-6 py-4 border-b border-[var(--line)] bg-[var(--surface-elevated)] flex items-center justify-between gap-4">
          <div>
            <p className="font-mono-spec text-[11px] uppercase tracking-widest text-[var(--ink-faint)]">
              {editingProject ? `EDITING RECORD #${editingProject.id}` : 'NEW PROJECT RECORD'}
            </p>
            <h2 id="drawer-title" className="font-serif-display text-2xl text-[var(--ink)]">
              {editingProject ? editingProject.projectName : 'Add Project'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPreview((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono-spec border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              {showPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showPreview ? 'Hide Preview' : 'Show Preview'}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving || isUploading}
              aria-label="Close editor"
              className="p-1.5 border border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <form id="admin-project-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-mono-spec text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          {/* Project Name & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-7">
              <label
                htmlFor="project-name"
                className="block font-mono-spec text-xs uppercase tracking-wider text-[var(--ink-faint)] mb-1.5"
              >
                Project Name *
              </label>
              <input
                id="project-name"
                type="text"
                required
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="e.g. Distributed Task Queue"
                className="w-full px-3 py-2 text-sm border border-[var(--line-strong)] bg-[var(--surface-elevated)] text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="sm:col-span-5">
              <span className="block font-mono-spec text-xs uppercase tracking-wider text-[var(--ink-faint)] mb-1.5">
                Status
              </span>
              <div className="grid grid-cols-3 border border-[var(--line-strong)] bg-[var(--surface-elevated)]">
                {STATUS_OPTIONS.map((opt) => {
                  const active = status === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setStatus(opt)}
                      className={`py-2 text-[11px] font-mono-spec uppercase transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--ink)] text-[var(--surface)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="project-description"
              className="block font-mono-spec text-xs uppercase tracking-wider text-[var(--ink-faint)] mb-1.5"
            >
              Description *
            </label>
            <textarea
              id="project-description"
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain the problem, system architecture, and measurable outcomes..."
              className="w-full px-3 py-2 text-sm leading-relaxed border border-[var(--line-strong)] bg-[var(--surface-elevated)] text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          {/* Tech Stack tags */}
          <div>
            <label
              htmlFor="project-tech-input"
              className="block font-mono-spec text-xs uppercase tracking-wider text-[var(--ink-faint)] mb-1.5"
            >
              Tech Stack
            </label>
            <div className="flex gap-2">
              <input
                id="project-tech-input"
                type="text"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={handleTechKeyDown}
                placeholder="Type a tag and press Enter (e.g. TypeScript, PostgreSQL)"
                className="flex-1 px-3 py-2 text-sm border border-[var(--line-strong)] bg-[var(--surface-elevated)] text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
              />
              <button
                type="button"
                onClick={commitTechInput}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-mono-spec border border-[var(--line-strong)] bg-[var(--surface-elevated)] text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>

            {techStack.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {techStack.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono-spec border border-[var(--line)] bg-[var(--surface-elevated)] text-[var(--ink)]"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTech(tag)}
                      aria-label={`Remove ${tag}`}
                      className="text-[var(--ink-faint)] hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Repository URL */}
          <div>
            <label
              htmlFor="project-repo"
              className="block font-mono-spec text-xs uppercase tracking-wider text-[var(--ink-faint)] mb-1.5"
            >
              Repository URL (Optional)
            </label>
            <input
              id="project-repo"
              type="url"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/username/repository"
              className="w-full px-3 py-2 text-sm border border-[var(--line-strong)] bg-[var(--surface-elevated)] text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          {/* Media: Upload File OR External URL */}
          <div className="border border-[var(--line)] bg-[var(--surface-elevated)] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--line)]">
              <span className="font-mono-spec text-xs uppercase tracking-wider text-[var(--ink-faint)]">
                Project Media (Image / Video)
              </span>
              <div className="flex items-center gap-1 font-mono-spec text-xs">
                <button
                  type="button"
                  onClick={() => setMediaMode('upload')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 border cursor-pointer ${
                    mediaMode === 'upload'
                      ? 'bg-[var(--ink)] text-[var(--surface)] border-[var(--ink)]'
                      : 'border-[var(--line)] text-[var(--ink-muted)]'
                  }`}
                >
                  <Upload className="w-3 h-3" />
                  Upload File
                </button>
                <button
                  type="button"
                  onClick={() => setMediaMode('url')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 border cursor-pointer ${
                    mediaMode === 'url'
                      ? 'bg-[var(--ink)] text-[var(--surface)] border-[var(--ink)]'
                      : 'border-[var(--line)] text-[var(--ink-muted)]'
                  }`}
                >
                  <LinkIcon className="w-3 h-3" />
                  External URL
                </button>
              </div>
            </div>

            {mediaMode === 'upload' ? (
              <div className="space-y-3">
                <label className="block border border-dashed border-[var(--line-strong)] bg-[var(--surface)] p-5 text-center cursor-pointer hover:border-[var(--accent)] transition-colors">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                    disabled={isUploading}
                    onChange={(e) => handleFileChange(e.target.files?.[0])}
                    className="hidden"
                  />
                  <Upload className="w-5 h-5 mx-auto text-[var(--ink-faint)]" />
                  <p className="mt-2 text-xs font-mono-spec text-[var(--ink)]">
                    {isUploading ? 'UPLOADING MEDIA...' : 'Click to choose an image or video file'}
                  </p>
                  <p className="mt-1 text-[11px] text-[var(--ink-faint)]">
                    JPG, PNG, WebP, GIF, MP4, WebM, MOV · up to 50 MB
                  </p>
                </label>

                {uploadInfo && (
                  <p className="font-mono-spec text-xs text-emerald-700 dark:text-emerald-300">
                    ✓ {uploadInfo}
                  </p>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-8">
                  <label
                    htmlFor="project-media-url"
                    className="block font-mono-spec text-[11px] uppercase text-[var(--ink-faint)] mb-1"
                  >
                    Media URL
                  </label>
                  <input
                    id="project-media-url"
                    type="text"
                    value={mediaUrl}
                    onChange={(e) => setMediaUrl(e.target.value)}
                    placeholder="https://... or /uploads/..."
                    className="w-full px-3 py-2 text-sm border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label
                    htmlFor="project-media-type"
                    className="block font-mono-spec text-[11px] uppercase text-[var(--ink-faint)] mb-1"
                  >
                    Media Type
                  </label>
                  <select
                    id="project-media-type"
                    value={mediaType}
                    onChange={(e) => setMediaType(e.target.value as MediaType)}
                    className="w-full px-3 py-2 text-sm border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                  >
                    <option value="image">Image</option>
                    <option value="video">Video</option>
                  </select>
                </div>
              </div>
            )}

            {mediaUrl && (
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--line)] text-xs font-mono-spec">
                <span className="truncate text-[var(--ink-muted)]">
                  Active ({mediaType}): {mediaUrl}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMediaUrl('');
                    setUploadInfo(null);
                  }}
                  className="shrink-0 inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  Clear
                </button>
              </div>
            )}
          </div>

          {/* Live Technical Broadsheet Card Preview */}
          {showPreview && (
            <div className="pt-2 space-y-2.5">
              <p className="font-mono-spec text-xs uppercase tracking-widest text-[var(--ink-faint)]">
                LIVE BROADSHEET CARD PREVIEW
              </p>
              <ProjectBroadsheetCard project={previewProject} index={0} previewMode />
            </div>
          )}
        </form>

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-[var(--line)] bg-[var(--surface-elevated)] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving || isUploading}
            className="px-4 py-2 text-xs font-mono-spec border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="admin-project-form"
            disabled={isSaving || isUploading}
            className="px-5 py-2 text-xs font-mono-spec bg-[var(--ink)] text-[var(--surface)] border border-[var(--ink)] hover:opacity-90 cursor-pointer disabled:opacity-50"
          >
            {isSaving
              ? 'Saving...'
              : editingProject
                ? 'Save Changes'
                : 'Create Project'}
          </button>
        </div>
      </div>
    </div>
  );
}
