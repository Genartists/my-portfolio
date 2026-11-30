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
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div className="w-full max-w-md os-window os-animate-window">
        <div className="bg-rose-700 text-white px-3 py-2 border-b-2 border-[var(--os-border)] flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono-spec text-xs font-bold tracking-wider">
            <AlertTriangle className="w-3.5 h-3.5" />
            CONFIRM_DELETE.DLG
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            aria-label="Close modal"
            className="w-5 h-5 inline-flex items-center justify-center bg-[var(--os-chrome)] text-[var(--ink)] border border-[var(--os-border)] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-4">
          <div className="os-well p-4">
            <h3
              id="delete-modal-title"
              className="font-pixel text-lg text-[var(--ink)]"
            >
              Delete &ldquo;{project.projectName}&rdquo;?
            </h3>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">
              This permanently removes record <span className="font-mono-spec font-bold">#{project.id}</span> from
              PostgreSQL. This action cannot be undone.
            </p>
          </div>

          <div className="mt-4 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onCancel}
              disabled={isDeleting}
              className="os-btn px-3.5 py-1.5 text-xs font-mono-spec font-bold disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isDeleting}
              className="px-3.5 py-1.5 text-xs font-mono-spec font-bold bg-rose-700 text-white border-2 border-[var(--os-border)] shadow-[2px_2px_0_var(--os-shadow)] hover:bg-rose-800 cursor-pointer disabled:opacity-50"
            >
              {isDeleting ? 'Deleting...' : 'Delete Project'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
