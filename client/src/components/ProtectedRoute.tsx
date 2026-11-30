import { useEffect, useState, type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { verifySession } from '../api/adminAPI';

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const [status, setStatus] = useState<'checking' | 'authed' | 'unauthed'>('checking');

  useEffect(() => {
    let cancelled = false;
    verifySession().then((ok) => {
      if (!cancelled) {
        setStatus(ok ? 'authed' : 'unauthed');
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (status === 'checking') {
    return (
      <div className="min-h-screen os-desktop-bg flex items-center justify-center p-4">
        <div className="os-window px-6 py-4 font-mono-spec text-xs font-bold text-[var(--ink)]">
          VERIFYING ADMIN.EXE SESSION...
        </div>
      </div>
    );
  }

  if (status === 'unauthed') {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
}
