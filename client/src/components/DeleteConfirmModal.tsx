import { AlertTriangle, X } from 'lucide-react';
import type { Project } from '../types/project';

interface DeleteConfirmModalProps {
  project: Project | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmModal({
  project,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div className="w-full max-w-md border border-[var(--line-strong)] bg-[var(--surface-elevated)] shadow-2xl">
        <div className="px-5 py-3.5 border-b border-[var(--line)] flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono-spec text-xs text-rose-700 dark:text-rose-400">
            <AlertTriangle className="w-4 h-4" />
            CONFIRM DELETION
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            aria-label="Close modal"
            className="text-[var(--ink-faint)] hover:text-[var(--ink)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">
          <h3
            id="delete-modal-title"
            className="font-serif-display text-2xl text-[var(--ink)]"
          >
            Delete &ldquo;{project.projectName}&rdquo;?
          </h3>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">
            This permanently removes project <span className="font-mono-spec">#{project.id}</span> from
            PostgreSQL. This action cannot be undone.
          </p>
        </div>

        <div className="px-5 py-3.5 border-t border-[var(--line)] bg-[var(--surface-subtle)]/50 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="px-3.5 py-2 text-xs font-mono-spec border border-[var(--line-strong)] bg-[var(--surface-elevated)] text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-3.5 py-2 text-xs font-mono-spec bg-rose-600 text-white border border-rose-700 hover:bg-rose-700 cursor-pointer disabled:opacity-50"
          >
            {isDeleting ? 'Deleting...' : 'Delete Project'}
          </button>
        </div>
      </div>
    </div>
  );
}
