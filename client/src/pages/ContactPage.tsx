import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Clock,
  Code2,
  Copy,
  Globe,
  Mail,
  RefreshCw,
} from 'lucide-react';
import { OsLayout } from '../components/OsLayout';
import { TypingText } from '../components/TypingText';
import { useProfile } from '../hooks/useProfile';

function extractHandle(url: string, prefix: string, fallback: string): string {
  try {
    const cleaned = url.replace(/\/+$/, '');
    const segment = cleaned.split('/').pop();
    return segment ? `${prefix}${segment}` : fallback;
  } catch {
    return fallback;
  }
}

export function ContactPage() {
  const { profile, error, isLoading, mutate } = useProfile();
  const [copiedEmail, setCopiedEmail] = useState(false);

  if (!profile) {
    return (
      <OsLayout
        activePathLabel="C:\PORTFOLIO\CONTACT.MSG"
        activeWindowLabel="CONTACT.MSG"
      >
        {error && !isLoading ? (
          <div className="border-2 border-rose-700 bg-rose-100 dark:bg-rose-950/50 p-5 flex flex-wrap items-center justify-between gap-4">
            <span className="font-mono-spec text-xs font-bold text-rose-900 dark:text-rose-200">
              ERR_PROFILE_UNREACHABLE — Could not load contact details.
            </span>
            <button
              type="button"
              onClick={() => void mutate()}
              className="os-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-spec font-bold"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              RETRY
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 flex-1" aria-busy="true">
            <div className="xl:col-span-7 bg-[var(--os-card)] border-2 border-[var(--os-border)] min-h-[380px] animate-pulse" />
            <div className="xl:col-span-5 bg-[var(--os-card)] border-2 border-[var(--os-border)] min-h-[380px] animate-pulse" />
          </div>
        )}
      </OsLayout>
    );
  }

  const githubHandle = extractHandle(profile.links.github, '@', '@Genartists');
  const linkedinHandle = extractHandle(profile.links.linkedin, 'in/', 'in/haophle');

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.links.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.links.email}`;
    }
  };

  return (
    <OsLayout
      activePathLabel="C:\PORTFOLIO\CONTACT.MSG"
      activeWindowLabel="CONTACT.MSG"
      titleRightSlot={
        <span className="px-2 py-0.5 bg-emerald-200 dark:bg-emerald-500/25 text-emerald-950 dark:text-emerald-200 border border-[var(--os-border)] font-mono-spec text-[11px] font-bold">
          {profile.availability}
        </span>
      }
      statusRight={<span>PORT 25 READY · {profile.location.toUpperCase()}</span>}
    >
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch flex-1">
        {/* Left 7 cols: Retro Correspondence Panel */}
        <div className="xl:col-span-7 bg-[var(--os-card)] border-2 border-[var(--os-border)] shadow-[4px_4px_0_var(--os-shadow)] p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="pb-4 border-b-2 border-dashed border-[var(--line)]">
              <p className="font-mono-spec text-xs font-bold uppercase text-[var(--accent)]">
                &gt; CORRESPONDENCE
              </p>
              <h1 className="mt-1 font-pixel text-2xl sm:text-3xl text-[var(--ink)]">
                <TypingText
                  phrases={['Get in Touch']}
                  loop={false}
                  typeSpeedMs={28}
                  hideCursorOnDone
                  reserveSpace
                />
              </h1>
              <p className="mt-2 text-sm sm:text-base text-[var(--ink-muted)]">
                Open to co-op positions, software engineering roles, and collaborating on full-stack builds. The fastest way to reach me is direct email.
              </p>
            </div>

            <div className="bg-[var(--os-well)] border-2 border-[var(--os-border)] p-4 space-y-2.5 font-mono-spec text-xs">
              <div className="flex flex-wrap justify-between gap-2 pb-2 border-b border-dashed border-[var(--line)]">
                <span className="text-[var(--ink-faint)]">TO:</span>
                <span className="font-bold text-[var(--ink)] break-all">
                  {profile.links.email}
                </span>
              </div>
              <div className="flex flex-wrap justify-between gap-2 pb-2 border-b border-dashed border-[var(--line)]">
                <span className="text-[var(--ink-faint)]">SUBJECT:</span>
                <span className="font-bold text-[var(--ink)]">
                  Co-op / Full-Stack Opportunity
                </span>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-[var(--ink-faint)]">RESPONSE TIME:</span>
                <span className="font-bold text-[var(--accent)]">
                  Usually within 24 hours
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="os-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-xs font-mono-spec font-bold"
            >
              {copiedEmail ? (
                <>
                  <Check className="w-4 h-4" />
                  COPIED EMAIL
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy Email
                </>
              )}
            </button>

            <a
              href={`mailto:${profile.links.email}`}
              className="os-btn inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-mono-spec font-bold"
            >
              <Mail className="w-4 h-4" />
              Send Email
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Right 5 cols: NETWORK.DIR + LOCAL_TIME.CLK */}
        <div className="xl:col-span-5 flex flex-col gap-5">
          <div className="flex-1 bg-[var(--os-card)] border-2 border-[var(--os-border)] shadow-[4px_4px_0_var(--os-shadow)] flex flex-col">
            <div className="px-3.5 py-2 border-b-2 border-[var(--os-border)] bg-[var(--os-titlebar)] text-[var(--os-titlebar-ink)] flex items-center justify-between font-mono-spec text-xs font-bold">
              <span>C:\PORTFOLIO\NETWORK.DIR</span>
              <span className="text-white/80">2 LINKS</span>
            </div>

            <div className="p-4 space-y-4 flex-1 flex flex-col justify-center">
              <div className="bg-[var(--os-well)] border-2 border-[var(--os-border)] p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 font-mono-spec text-xs font-bold text-[var(--accent)]">
                    <Code2 className="w-4 h-4" />
                    GITHUB
                  </div>
                  <p className="mt-1 font-mono-spec text-sm font-bold text-[var(--ink)]">
                    {githubHandle}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                    Source code &amp; repositories
                  </p>
                </div>
                <a
                  href={profile.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className="os-btn shrink-0 inline-flex items-center gap-1 px-3 py-1.5 text-xs font-mono-spec font-bold"
                >
                  Open GitHub <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="bg-[var(--os-well)] border-2 border-[var(--os-border)] p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 font-mono-spec text-xs font-bold text-[var(--accent)]">
                    <Globe className="w-4 h-4" />
                    LINKEDIN
                  </div>
                  <p className="mt-1 font-mono-spec text-sm font-bold text-[var(--ink)]">
                    {linkedinHandle}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                    Experience &amp; direct messaging
                  </p>
                </div>
                <a
                  href={profile.links.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="os-btn shrink-0 inline-flex items-center gap-1 px-3 py-1.5 text-xs font-mono-spec font-bold"
                >
                  Open LinkedIn <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          <div className="bg-[var(--os-card)] border-2 border-[var(--os-border)] shadow-[4px_4px_0_var(--os-shadow)]">
            <div className="px-3.5 py-2 border-b-2 border-[var(--os-border)] bg-[var(--os-titlebar)] text-[var(--os-titlebar-ink)] font-mono-spec text-xs font-bold">
              C:\PORTFOLIO\LOCAL_TIME.CLK
            </div>
            <div className="p-4 flex items-center justify-between gap-3 font-mono-spec text-xs">
              <div className="flex items-center gap-2 font-bold text-[var(--ink)]">
                <Clock className="w-4 h-4 text-[var(--accent)]" />
                <span>{profile.location} (EST)</span>
              </div>
              <span className="font-bold text-emerald-700 dark:text-emerald-300">
                OPEN TO ROLES
              </span>
            </div>
          </div>
        </div>
      </div>
    </OsLayout>
  );
}
