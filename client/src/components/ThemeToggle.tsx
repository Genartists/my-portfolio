import { Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../hooks/useTheme';

interface ThemeToggleProps {
  theme: ThemeMode;
  onToggle: () => void;
}

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`Switch to ${isDark ? 'paper light' : 'blueprint dark'} mode`}
      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono-spec border border-[var(--line-strong)] bg-[var(--surface-elevated)] text-[var(--ink)] hover:border-[var(--ink)] transition-colors cursor-pointer"
    >
      {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
      <span>{isDark ? 'PAPER' : 'BLUEPRINT'}</span>
    </button>
  );
}
