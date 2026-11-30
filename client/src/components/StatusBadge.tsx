import type { ProjectStatus } from '../types/project';

interface StatusBadgeProps {
  status: ProjectStatus;
}

const STATUS_STYLES: Record<
  ProjectStatus,
  { dot: string; text: string; bg: string; label: string }
> = {
  completed: {
    dot: 'bg-emerald-500',
    text: 'text-emerald-800 dark:text-emerald-300',
    bg: 'bg-emerald-500/10 border-emerald-600/30 dark:border-emerald-400/30',
    label: 'COMPLETED',
  },
  ongoing: {
    dot: 'bg-amber-500',
    text: 'text-amber-800 dark:text-amber-300',
    bg: 'bg-amber-500/10 border-amber-600/30 dark:border-amber-400/30',
    label: 'ONGOING',
  },
  archived: {
    dot: 'bg-zinc-400',
    text: 'text-zinc-600 dark:text-slate-400',
    bg: 'bg-zinc-500/10 border-zinc-500/30',
    label: 'ARCHIVED',
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.completed;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-mono-spec font-medium tracking-wider border ${style.bg} ${style.text}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
}
