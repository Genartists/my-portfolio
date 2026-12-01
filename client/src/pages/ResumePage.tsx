import { ArrowUpRight, FileDown, Mail, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { resolveMediaUrl } from '../api/media';
import { OsLayout } from '../components/OsLayout';
import { TypingText } from '../components/TypingText';
import { useProfile } from '../hooks/useProfile';

export function ResumePage() {
  const { profile, error, isLoading, mutate } = useProfile();

  if (!profile) {
    return (
      <OsLayout
        activePathLabel="C:\PORTFOLIO\RESUME.PDF"
        activeWindowLabel="RESUME.PDF"
      >
        {error && !isLoading ? (
          <div className="border-2 border-rose-700 bg-rose-100 dark:bg-rose-950/50 p-5 flex flex-wrap items-center justify-between gap-4">
            <span className="font-mono-spec text-xs font-bold text-rose-900 dark:text-rose-200">
              ERR_PROFILE_UNREACHABLE — Could not load resume configuration.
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
            <div className="xl:col-span-8 bg-[var(--os-card)] border-2 border-[var(--os-border)] h-[520px] animate-pulse" />
            <div className="xl:col-span-4 bg-[var(--os-card)] border-2 border-[var(--os-border)] h-80 animate-pulse" />
          </div>
        )}
      </OsLayout>
    );
  }

  const resumeHref = resolveMediaUrl(profile.links.resumeUrl) ?? '/HarryLe_Resume.pdf';
  const fileLabel = (profile.links.resumeUrl.split('/').pop() || 'RESUME.PDF').toUpperCase();
  const downloadName = `${profile.name.replace(/\s+/g, '') || 'Resume'}_Resume.pdf`;

  return (
    <OsLayout
      activePathLabel="C:\PORTFOLIO\RESUME.PDF"
      activeWindowLabel="RESUME.PDF"
      statusRight={<span>DOCUMENT: {fileLabel} · READ-ONLY</span>}
    >
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start flex-1">
        {/* Left 8 cols: Embedded PDF Viewer */}
        <div className="xl:col-span-8 space-y-4">
          <div className="pb-3 border-b-2 border-dashed border-[var(--line)]">
            <p className="font-mono-spec text-xs font-bold uppercase text-[var(--accent)]">
              &gt; CURRICULUM VITAE
            </p>
            <h1 className="mt-1 font-pixel text-2xl sm:text-3xl text-[var(--ink)]">
              <TypingText
                key={profile.name}
                phrases={[`${profile.name} — Resume`]}
                loop={false}
                typeSpeedMs={26}
                hideCursorOnDone
                reserveSpace
              />
            </h1>
          </div>

          <div className="bg-[var(--os-chrome)] border-2 border-[var(--os-border)] shadow-[4px_4px_0_var(--os-shadow)] p-2">
            <div className="os-well overflow-hidden bg-white">
              <iframe
                src={resumeHref}
                title={`${profile.name} Resume PDF`}
                className="w-full h-[700px] border-0 block"
              />
            </div>
          </div>

          <p className="text-xs font-mono-spec text-[var(--ink-faint)]">
            If the embedded viewer does not render on your device, use Download PDF in DOC_ACTIONS.EXE.
          </p>
        </div>

        {/* Right 4 cols: DOC_ACTIONS.EXE Panel */}
        <div className="xl:col-span-4 bg-[var(--os-card)] border-2 border-[var(--os-border)] shadow-[4px_4px_0_var(--os-shadow)] flex flex-col">
          <div className="px-3.5 py-2 border-b-2 border-[var(--os-border)] bg-[var(--os-titlebar)] text-[var(--os-titlebar-ink)] font-mono-spec text-xs font-bold">
            C:\PORTFOLIO\DOC_ACTIONS.EXE
          </div>

          <div className="p-5 space-y-5">
            <div className="space-y-2.5">
              <a
                href={resumeHref}
                download={downloadName}
                className="w-full os-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-mono-spec font-bold"
              >
                <FileDown className="w-4 h-4" />
                Download PDF
              </a>
              <a
                href={resumeHref}
                target="_blank"
                rel="noreferrer"
                className="w-full os-btn inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-mono-spec font-bold"
              >
                Open Fullscreen
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <Link
                to="/contact"
                className="w-full os-btn inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-mono-spec font-bold"
              >
                <Mail className="w-3.5 h-3.5" />
                Contact {profile.name}
              </Link>
            </div>

            <div className="pt-4 border-t-2 border-dashed border-[var(--line)] space-y-2.5 font-mono-spec text-xs">
              <p className="font-bold uppercase text-[var(--accent)]">
                PROFILE SUMMARY
              </p>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--ink-faint)]">NAME</span>
                <span className="font-bold text-right">{profile.name}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--ink-faint)]">ROLE</span>
                <span className="font-bold text-right">{profile.role}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--ink-faint)]">LOCATION</span>
                <span className="font-bold text-right">{profile.location}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--ink-faint)]">STATUS</span>
                <span className="font-bold text-right text-emerald-700 dark:text-emerald-300">
                  {profile.availability}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </OsLayout>
  );
}
