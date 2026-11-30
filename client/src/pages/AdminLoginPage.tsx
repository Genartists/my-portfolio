import axios from 'axios';
import { ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login, verifySession } from '../api/adminAPI';
import { ThemeToggle } from '../components/ThemeToggle';
import { PROFILE } from '../config/profile';
import { useTheme } from '../hooks/useTheme';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    verifySession().then((ok) => {
      if (!cancelled && ok) {
        navigate('/admin', { replace: true });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!password.trim()) {
      setError('Password is required.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(password);
      navigate('/admin', { replace: true });
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.error ||
            'Unable to sign in. Check your password and make sure the server is running.'
        );
      } else {
        setError('Unable to sign in.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--surface)] text-[var(--ink)] blueprint-grid flex flex-col">
      <header className="border-b border-[var(--line)] bg-[var(--surface)]/95 px-5 sm:px-8 h-14 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-mono-spec text-[var(--ink-muted)] hover:text-[var(--ink)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Portfolio
        </Link>
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
      </header>

      <main className="flex-1 flex items-center justify-center p-5">
        <div className="w-full max-w-md border border-[var(--line-strong)] bg-[var(--surface-elevated)] shadow-lg">
          <div className="px-6 py-4 border-b border-[var(--line)] bg-[var(--surface-subtle)]/60 flex items-center justify-between font-mono-spec text-xs">
            <span className="inline-flex items-center gap-2 text-[var(--ink)]">
              <Lock className="w-3.5 h-3.5" />
              ADMIN ACCESS
            </span>
            <span className="text-[var(--ink-faint)]">{PROFILE.docId}</span>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div>
              <h1 className="font-serif-display text-3xl font-medium text-[var(--ink)]">
                Portfolio Workspace
              </h1>
              <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
                Enter your admin password to manage projects, statuses, and media.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs font-mono-spec text-rose-700 dark:text-rose-300"
              >
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="admin-password"
                className="block font-mono-spec text-xs uppercase tracking-wider text-[var(--ink-faint)] mb-1.5"
              >
                Admin Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full pl-3 pr-10 py-2.5 text-sm border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-faint)] hover:text-[var(--ink)] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 text-xs font-mono-spec uppercase tracking-wider bg-[var(--ink)] text-[var(--surface)] border border-[var(--ink)] hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Authenticating...' : 'Sign In →'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
