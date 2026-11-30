import type { ProjectStatus } from '../types/project';

interface StatusBadgeProps {
  status: ProjectStatus;
}

const STATUS_STYLES: Record<
  ProjectStatus,
  { bg: string; text: string; label: string }
> = {
  completed: {
    bg: 'bg-emerald-200 dark:bg-emerald-500/20',
    text: 'text-emerald-950 dark:text-emerald-300',
    label: 'COMPLETED',
  },
  ongoing: {
    bg: 'bg-amber-200 dark:bg-amber-500/20',
    text: 'text-amber-950 dark:text-amber-300',
    label: 'ONGOING',
  },
  archived: {
    bg: 'bg-zinc-300 dark:bg-slate-700/60',
    text: 'text-zinc-900 dark:text-slate-300',
    label: 'ARCHIVED',
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.completed;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-mono-spec font-bold tracking-wider border-2 border-[var(--os-border)] ${style.bg} ${style.text}`}
    >
      {style.label}
    </span>
  );
}
