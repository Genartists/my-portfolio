import axios from 'axios';
import { ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login, verifySession } from '../api/adminAPI';
import { OsWindow } from '../components/OsWindow';
import { ThemeToggle } from '../components/ThemeToggle';
import { TypingText } from '../components/TypingText';
import { OS_DOC_ID } from '../config/navigation';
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
    <div className="min-h-screen os-desktop-bg text-[var(--ink)] flex flex-col">
      <header className="bg-[var(--os-chrome)] border-b-2 border-[var(--os-border)] shadow-[0_2px_0_var(--os-shadow)] px-4 py-2">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link
            to="/"
            className="os-btn inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono-spec font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Desktop
          </Link>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-5">
        <div className="w-full max-w-md">
          <OsWindow
            title="C:\PORTFOLIO\ADMIN_LOGIN.EXE"
            footer={
              <>
                <span className="inline-flex items-center gap-1">
                  <Lock className="w-3 h-3" /> AUTH REQUIRED
                </span>
                <span>{OS_DOC_ID}</span>
              </>
            }
          >
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <h1 className="font-pixel text-2xl text-[var(--ink)]">
                  <TypingText
                    phrases={['Admin Workspace']}
                    loop={false}
                    typeSpeedMs={28}
                    hideCursorOnDone
                    reserveSpace
                  />
                </h1>
                <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
                  Enter your admin password to manage projects, statuses, and media.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="border-2 border-rose-700 bg-rose-100 dark:bg-rose-950/60 px-3.5 py-2.5 text-xs font-mono-spec font-bold text-rose-900 dark:text-rose-200"
                >
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-password"
                  className="block font-mono-spec text-xs font-bold uppercase text-[var(--ink)] mb-1.5"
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
                    className="w-full pl-3 pr-10 py-2.5 text-sm bg-[var(--os-card)] border-2 border-[var(--os-border)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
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
                className="w-full os-btn-primary py-2.5 text-xs font-mono-spec font-bold uppercase tracking-wider disabled:opacity-50"
              >
                {isSubmitting ? 'Authenticating...' : 'Sign In →'}
              </button>
            </form>
          </OsWindow>
        </div>
      </main>
    </div>
  );
}
