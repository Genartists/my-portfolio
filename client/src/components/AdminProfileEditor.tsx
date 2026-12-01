import axios from 'axios';
import {
  Check,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import useSWR, { useSWRConfig } from 'swr';
import {
  getAdminProfile,
  updateAdminProfile,
  uploadMedia,
  uploadResumePdf,
} from '../api/adminAPI';
import { resolveMediaUrl } from '../api/media';
import { PUBLIC_PROFILE_SWR_KEY } from '../hooks/useProfile';
import type { SiteProfile, StarringKind } from '../types/profile';
import { StarringInBox } from './StarringInBox';
import { TypingText } from './TypingText';

function cloneProfile(source: SiteProfile): SiteProfile {
  return {
    ...source,
    typingRoles: [...source.typingRoles],
    starringIn: source.starringIn.map((item) => ({ ...item })),
    links: { ...source.links },
  };
}

function normalizeEditableProfile(profile: SiteProfile): SiteProfile {
  const cloned = cloneProfile(profile);
  if (cloned.starringIn.length === 0) {
    cloned.starringIn.push({
      kind: 'education',
      title: '',
      organization: '',
      period: '',
      logoUrl: null,
    });
  }
  return cloned;
}

interface AdminProfileFormProps {
  initialProfile: SiteProfile;
  onSaved: (saved: SiteProfile) => void;
}

function AdminProfileForm({ initialProfile, onSaved }: AdminProfileFormProps) {
  const [savedSnapshot, setSavedSnapshot] = useState<SiteProfile>(() =>
    normalizeEditableProfile(initialProfile)
  );
  const [draft, setDraft] = useState<SiteProfile>(() =>
    normalizeEditableProfile(initialProfile)
  );
  const [newRoleInput, setNewRoleInput] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isUploadingResume, setIsUploadingResume] = useState(false);
  const [uploadingLogoIdx, setUploadingLogoIdx] = useState<number | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const avatarFileRef = useRef<HTMLInputElement | null>(null);
  const resumeFileRef = useRef<HTMLInputElement | null>(null);

  const updateDraft = (updater: (prev: SiteProfile) => SiteProfile) => {
    setDraft(updater);
    setIsDirty(true);
    setSaveSuccess(false);
    setError(null);
  };

  const handleAddRole = () => {
    const trimmed = newRoleInput.trim();
    if (!trimmed) return;
    updateDraft((prev) => ({
      ...prev,
      typingRoles: prev.typingRoles.includes(trimmed)
        ? prev.typingRoles
        : [...prev.typingRoles, trimmed],
    }));
    setNewRoleInput('');
  };

  const handleRemoveRole = (index: number) => {
    if (draft.typingRoles.length <= 1) return;
    updateDraft((prev) => ({
      ...prev,
      typingRoles: prev.typingRoles.filter((_, i) => i !== index),
    }));
  };

  const handleAvatarUpload = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setUploadStatus(null);
    setIsUploadingAvatar(true);
    try {
      const uploaded = await uploadMedia(file);
      updateDraft((prev) => ({ ...prev, avatarUrl: uploaded.mediaUrl }));
      setUploadStatus(`Uploaded portrait: ${uploaded.originalName}`);
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.error || 'Avatar upload failed'
        : 'Avatar upload failed';
      setError(msg);
    } finally {
      setIsUploadingAvatar(false);
      if (avatarFileRef.current) avatarFileRef.current.value = '';
    }
  };

  const handleResumeUpload = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setUploadStatus(null);
    setIsUploadingResume(true);
    try {
      const uploaded = await uploadResumePdf(file);
      updateDraft((prev) => ({
        ...prev,
        links: { ...prev.links, resumeUrl: uploaded.resumeUrl },
      }));
      setUploadStatus(`Uploaded resume PDF: ${uploaded.originalName}`);
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.error || 'Resume upload failed'
        : 'Resume upload failed';
      setError(msg);
    } finally {
      setIsUploadingResume(false);
      if (resumeFileRef.current) resumeFileRef.current.value = '';
    }
  };

  const handleLogoUpload = async (index: number, file: File | undefined) => {
    if (!file) return;
    setError(null);
    setUploadStatus(null);
    setUploadingLogoIdx(index);
    try {
      const uploaded = await uploadMedia(file);
      updateDraft((prev) => ({
        ...prev,
        starringIn: prev.starringIn.map((item, idx) =>
          idx === index ? { ...item, logoUrl: uploaded.mediaUrl } : item
        ),
      }));
      setUploadStatus(`Uploaded logo: ${uploaded.originalName}`);
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.error || 'Logo upload failed'
        : 'Logo upload failed';
      setError(msg);
    } finally {
      setUploadingLogoIdx(null);
    }
  };

  const handleAddStarring = () => {
    if (draft.starringIn.length >= 6) return;
    updateDraft((prev) => ({
      ...prev,
      starringIn: [
        ...prev.starringIn,
        {
          kind: 'work',
          title: '',
          organization: '',
          period: '',
          logoUrl: null,
        },
      ],
    }));
  };

  const handleRemoveStarring = (index: number) => {
    if (draft.starringIn.length <= 1) return;
    updateDraft((prev) => ({
      ...prev,
      starringIn: prev.starringIn.filter((_, idx) => idx !== index),
    }));
  };

  const handleDiscard = () => {
    setDraft(cloneProfile(savedSnapshot));
    setIsDirty(false);
    setError(null);
    setSaveSuccess(false);
    setUploadStatus(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaveSuccess(false);

    if (!draft.name.trim() || !draft.headline.trim() || !draft.summary.trim()) {
      setError('Display Name, Hero Headline, and Bio Summary are required.');
      return;
    }

    const cleanedStarring = draft.starringIn
      .map((item) => ({
        kind: item.kind,
        title: item.title.trim(),
        organization: item.organization.trim(),
        ...(item.period?.trim() ? { period: item.period.trim() } : {}),
        logoUrl: item.logoUrl?.trim() ? item.logoUrl.trim() : null,
      }))
      .filter((item) => item.title && item.organization);

    if (cleanedStarring.length === 0) {
      setError(
        'Please provide at least one Starring In entry with both a role/program and school/company.'
      );
      return;
    }

    const payload: SiteProfile = {
      ...draft,
      name: draft.name.trim(),
      role: draft.role.trim(),
      location: draft.location.trim(),
      availability: draft.availability.trim(),
      revision: draft.revision.trim(),
      avatarUrl: draft.avatarUrl.trim() || '/avatar.jpg',
      avatarBadge: draft.avatarBadge.trim() || 'ID #001',
      headline: draft.headline.trim(),
      summary: draft.summary.trim(),
      currentFocus: draft.currentFocus.trim(),
      typingRoles: draft.typingRoles.map((r) => r.trim()).filter(Boolean),
      starringIn: cleanedStarring,
      links: {
        email: draft.links.email.trim(),
        github: draft.links.github.trim(),
        linkedin: draft.links.linkedin.trim(),
        resumeUrl: draft.links.resumeUrl.trim() || '/HarryLe_Resume.pdf',
      },
    };

    setIsSaving(true);
    try {
      const saved = await updateAdminProfile(payload);
      const normalized = normalizeEditableProfile(saved);
      setSavedSnapshot(normalized);
      setDraft(normalized);
      setIsDirty(false);
      setSaveSuccess(true);
      onSaved(saved);
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.error || 'Failed to save profile'
        : 'Failed to save profile';
      setError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const previewAvatar = resolveMediaUrl(draft.avatarUrl) ?? '/avatar.jpg';
  const previewResumeLabel =
    draft.links.resumeUrl.split('/').pop() || 'RESUME.PDF';

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header & Save Bar */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b-2 border-dashed border-[var(--line)]">
        <div>
          <p className="font-mono-spec text-xs font-bold uppercase text-[var(--accent)]">
            &gt; OPERATOR CONFIGURATION
          </p>
          <h1 className="mt-1 font-pixel text-2xl sm:text-3xl text-[var(--ink)]">
            <TypingText
              phrases={['Profile Settings']}
              loop={false}
              typeSpeedMs={26}
              hideCursorOnDone
              reserveSpace
            />
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[var(--ink-muted)]">
            Edit your public portfolio copy, portrait photo, links, and resume PDF—saved directly to PostgreSQL.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-2.5 py-1 border-2 border-[var(--os-border)] font-mono-spec text-[11px] font-bold ${
              isDirty
                ? 'bg-amber-200 dark:bg-amber-500/30 text-amber-950 dark:text-amber-200'
                : 'bg-[var(--os-well)] text-[var(--ink-muted)]'
            }`}
          >
            {isDirty ? '● UNSAVED CHANGES' : '● SYNCED'}
          </span>

          <button
            type="button"
            onClick={handleDiscard}
            disabled={!isDirty || isSaving}
            className="os-btn inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono-spec font-bold disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Discard
          </button>

          <button
            type="submit"
            disabled={isSaving || isUploadingAvatar || isUploadingResume}
            className="os-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono-spec font-bold uppercase disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" />
            {isSaving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="border-2 border-rose-700 bg-rose-100 dark:bg-rose-950/60 px-4 py-2.5 font-mono-spec text-xs font-bold text-rose-900 dark:text-rose-200"
        >
          {error}
        </div>
      )}

      {saveSuccess && (
        <div
          role="status"
          className="border-2 border-[var(--os-border)] bg-emerald-100 dark:bg-emerald-950/50 px-4 py-2.5 font-mono-spec text-xs font-bold text-emerald-950 dark:text-emerald-200 flex items-center justify-between gap-2"
        >
          <span className="inline-flex items-center gap-1.5">
            <Check className="w-4 h-4" />
            PROFILE SAVED TO POSTGRESQL — LIVE ON PUBLIC ROUTES
          </span>
          <button
            type="button"
            onClick={() => setSaveSuccess(false)}
            className="underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {uploadStatus && (
        <div className="border-2 border-[var(--os-border)] bg-[var(--os-well)] px-4 py-2 font-mono-spec text-xs font-bold text-[var(--accent)]">
          {uploadStatus} — click Save Profile to publish.
        </div>
      )}

      {/* 12-Col Split: Left 7 Cols Form Sections | Right 5 Cols Sticky Live Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-5">
          {/* Section 01: Identity & Avatar */}
          <section className="bg-[var(--os-card)] border-2 border-[var(--os-border)] shadow-[3px_3px_0_var(--os-shadow)]">
            <div className="px-3.5 py-2 border-b-2 border-[var(--os-border)] bg-[var(--os-titlebar)] text-[var(--os-titlebar-ink)] flex items-center justify-between font-mono-spec text-xs font-bold">
              <span>01 // IDENTITY &amp; AVATAR</span>
              <span className="text-white/75">OPERATOR_ID.EXE</span>
            </div>
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="block space-y-1">
                  <span className="block font-mono-spec text-[11px] font-bold uppercase text-[var(--ink)]">
                    Display Name *
                  </span>
                  <input
                    aria-label="Display Name"
                    type="text"
                    required
                    value={draft.name}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-xs font-mono-spec os-well text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="block font-mono-spec text-[11px] font-bold uppercase text-[var(--ink)]">
                    Primary Role
                  </span>
                  <input
                    aria-label="Primary Role"
                    type="text"
                    value={draft.role}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, role: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-xs font-mono-spec os-well text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="block font-mono-spec text-[11px] font-bold uppercase text-[var(--ink)]">
                    Location
                  </span>
                  <input
                    aria-label="Location"
                    type="text"
                    value={draft.location}
                    onChange={(e) =>
                      updateDraft((prev) => ({ ...prev, location: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-xs font-mono-spec os-well text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="block font-mono-spec text-[11px] font-bold uppercase text-[var(--ink)]">
                    Availability Badge
                  </span>
                  <input
                    aria-label="Availability Badge"
                    type="text"
                    value={draft.availability}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        availability: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 text-xs font-mono-spec os-well text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  />
                </label>
              </div>

              <div className="pt-3 border-t-2 border-dashed border-[var(--line)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-spec text-[11px] font-bold uppercase text-[var(--ink)]">
                    Portrait Photo (JPG / PNG / WebP)
                  </span>
                  <button
                    type="button"
                    disabled={isUploadingAvatar}
                    onClick={() => avatarFileRef.current?.click()}
                    className="os-btn inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono-spec font-bold disabled:opacity-60"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {isUploadingAvatar ? 'Uploading...' : 'Upload New Photo'}
                  </button>
                  <input
                    ref={avatarFileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => handleAvatarUpload(e.target.files?.[0])}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="sm:col-span-2 block space-y-1">
                    <span className="block font-mono-spec text-[11px] text-[var(--ink-faint)] uppercase">
                      Avatar Path or URL
                    </span>
                    <input
                      aria-label="Avatar Path or URL"
                      type="text"
                      value={draft.avatarUrl}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          avatarUrl: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-1.5 text-xs font-mono-spec os-well text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="block font-mono-spec text-[11px] text-[var(--ink-faint)] uppercase">
                      ID Badge Label
                    </span>
                    <input
                      aria-label="ID Badge Label"
                      type="text"
                      value={draft.avatarBadge}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          avatarBadge: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-1.5 text-xs font-mono-spec os-well text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                    />
                  </label>
                </div>
              </div>
            </div>
          </section>

          {/* Section 02: Overview Copy & Typing Roles */}
          <section className="bg-[var(--os-card)] border-2 border-[var(--os-border)] shadow-[3px_3px_0_var(--os-shadow)]">
            <div className="px-3.5 py-2 border-b-2 border-[var(--os-border)] bg-[var(--os-titlebar)] text-[var(--os-titlebar-ink)] flex items-center justify-between font-mono-spec text-xs font-bold">
              <span>02 // OVERVIEW COPY &amp; TYPING ROLES</span>
              <span className="text-white/75">README.TXT</span>
            </div>
            <div className="p-4 space-y-4">
              <label className="block space-y-1">
                <span className="block font-mono-spec text-[11px] font-bold uppercase text-[var(--ink)]">
                  Hero Headline *
                </span>
                <input
                  aria-label="Hero Headline"
                  type="text"
                  required
                  value={draft.headline}
                  onChange={(e) =>
                    updateDraft((prev) => ({ ...prev, headline: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-xs font-mono-spec font-bold os-well text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                />
              </label>

              <div className="space-y-2">
                <span className="block font-mono-spec text-[11px] font-bold uppercase text-[var(--ink)]">
                  Typing Role Ticker Phrases
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {draft.typingRoles.map((phrase, idx) => (
                    <span
                      key={`${idx}-${phrase}`}
                      className="inline-flex items-center gap-1.5 px-2 py-1 border-2 border-[var(--os-border)] bg-[var(--os-well)] font-mono-spec text-xs font-bold text-[var(--ink)]"
                    >
                      <span>{phrase}</span>
                      <button
                        type="button"
                        aria-label={`Remove ${phrase}`}
                        disabled={draft.typingRoles.length <= 1}
                        onClick={() => handleRemoveRole(idx)}
                        className="text-rose-700 dark:text-rose-300 disabled:opacity-30 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    aria-label="New typing role phrase"
                    type="text"
                    value={newRoleInput}
                    onChange={(e) => setNewRoleInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddRole();
                      }
                    }}
                    placeholder="Add a typing phrase (e.g. Cloud & Backend Builder)..."
                    className="flex-1 px-3 py-1.5 text-xs font-mono-spec os-well text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  />
                  <button
                    type="button"
                    onClick={handleAddRole}
                    className="os-btn inline-flex items-center gap-1 px-3 py-1.5 text-xs font-mono-spec font-bold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
              </div>

              <label className="block space-y-1">
                <span className="block font-mono-spec text-[11px] font-bold uppercase text-[var(--ink)]">
                  Bio Summary * (separate paragraphs with a blank line)
                </span>
                <textarea
                  aria-label="Bio Summary"
                  rows={5}
                  required
                  value={draft.summary}
                  onChange={(e) =>
                    updateDraft((prev) => ({ ...prev, summary: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-xs sm:text-sm leading-relaxed os-well text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                />
              </label>

              <label className="block space-y-1">
                <span className="block font-mono-spec text-[11px] font-bold uppercase text-[var(--ink)]">
                  // CURRENT_FOCUS.TXT Note
                </span>
                <textarea
                  aria-label="Current Focus Note"
                  rows={2}
                  value={draft.currentFocus}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      currentFocus: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 text-xs sm:text-sm leading-relaxed os-well text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                />
              </label>
            </div>
          </section>

          {/* Section 03: Starring In (School & Internships) */}
          <section className="bg-[var(--os-card)] border-2 border-[var(--os-border)] shadow-[3px_3px_0_var(--os-shadow)]">
            <div className="px-3.5 py-2 border-b-2 border-[var(--os-border)] bg-[var(--os-titlebar)] text-[var(--os-titlebar-ink)] flex items-center justify-between gap-2 font-mono-spec text-xs font-bold">
              <span>03 // STARRING IN (SCHOOL &amp; EXPERIENCE)</span>
              <button
                type="button"
                disabled={draft.starringIn.length >= 6}
                onClick={handleAddStarring}
                className="px-2 py-0.5 text-[11px] font-bold bg-[var(--os-card)] text-[var(--ink)] border-2 border-[var(--os-border)] shadow-[1px_1px_0_var(--os-shadow)] cursor-pointer disabled:opacity-50 inline-flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                Add Entry
              </button>
            </div>
            <div className="p-4 space-y-3.5">
              {draft.starringIn.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-[var(--os-well)] border-2 border-[var(--os-border)] p-3.5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-dashed border-[var(--line)]">
                    <span className="font-mono-spec text-[11px] font-bold text-[var(--accent)]">
                      ENTRY #{idx + 1}
                    </span>
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Entry ${idx + 1} Type`}
                        value={item.kind}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            starringIn: prev.starringIn.map((entry, i) =>
                              i === idx
                                ? { ...entry, kind: e.target.value as StarringKind }
                                : entry
                            ),
                          }))
                        }
                        className="px-2 py-1 text-[11px] font-mono-spec font-bold bg-[var(--os-card)] border border-[var(--os-border)] text-[var(--ink)]"
                      >
                        <option value="education">Education</option>
                        <option value="work">Internship / Work</option>
                        <option value="achievement">Achievement</option>
                      </select>

                      <button
                        type="button"
                        aria-label={`Remove Entry ${idx + 1}`}
                        disabled={draft.starringIn.length <= 1}
                        onClick={() => handleRemoveStarring(idx)}
                        className="px-2 py-1 text-[11px] font-mono-spec font-bold border border-[var(--os-border)] bg-rose-100 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200 disabled:opacity-40 cursor-pointer inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <label className="block space-y-1">
                      <span className="block font-mono-spec text-[10px] font-bold uppercase text-[var(--ink-faint)]">
                        Program or Role *
                      </span>
                      <input
                        aria-label={`Entry ${idx + 1} Title`}
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            starringIn: prev.starringIn.map((entry, i) =>
                              i === idx ? { ...entry, title: e.target.value } : entry
                            ),
                          }))
                        }
                        placeholder="e.g. Software Developer Intern"
                        className="w-full px-2.5 py-1.5 text-xs font-mono-spec font-bold bg-[var(--os-card)] border border-[var(--os-border)] text-[var(--ink)]"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="block font-mono-spec text-[10px] font-bold uppercase text-[var(--ink-faint)]">
                        School or Company *
                      </span>
                      <input
                        aria-label={`Entry ${idx + 1} Organization`}
                        type="text"
                        value={item.organization}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            starringIn: prev.starringIn.map((entry, i) =>
                              i === idx
                                ? { ...entry, organization: e.target.value }
                                : entry
                            ),
                          }))
                        }
                        placeholder="e.g. Humber Polytechnic"
                        className="w-full px-2.5 py-1.5 text-xs font-mono-spec bg-[var(--os-card)] border border-[var(--os-border)] text-[var(--ink)]"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="block font-mono-spec text-[10px] font-bold uppercase text-[var(--ink-faint)]">
                        Period (Optional)
                      </span>
                      <input
                        aria-label={`Entry ${idx + 1} Period`}
                        type="text"
                        value={item.period ?? ''}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            starringIn: prev.starringIn.map((entry, i) =>
                              i === idx ? { ...entry, period: e.target.value } : entry
                            ),
                          }))
                        }
                        placeholder="e.g. Expected 2027 / Summer 2025"
                        className="w-full px-2.5 py-1.5 text-xs font-mono-spec bg-[var(--os-card)] border border-[var(--os-border)] text-[var(--ink)]"
                      />
                    </label>

                    <div className="space-y-1">
                      <span className="block font-mono-spec text-[10px] font-bold uppercase text-[var(--ink-faint)]">
                        Logo URL or Upload (Optional)
                      </span>
                      <div className="flex gap-1.5">
                        <input
                          aria-label={`Entry ${idx + 1} Logo URL`}
                          type="text"
                          value={item.logoUrl ?? ''}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              starringIn: prev.starringIn.map((entry, i) =>
                                i === idx
                                  ? { ...entry, logoUrl: e.target.value || null }
                                  : entry
                              ),
                            }))
                          }
                          placeholder="/uploads/... or https://..."
                          className="flex-1 min-w-0 px-2.5 py-1.5 text-xs font-mono-spec bg-[var(--os-card)] border border-[var(--os-border)] text-[var(--ink)]"
                        />
                        <label className="os-btn shrink-0 px-2 py-1 text-[11px] font-mono-spec font-bold inline-flex items-center gap-1">
                          <Upload className="w-3 h-3" />
                          <span>{uploadingLogoIdx === idx ? '...' : 'Logo'}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            className="hidden"
                            onChange={(e) => {
                              void handleLogoUpload(idx, e.target.files?.[0]);
                              e.target.value = '';
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section 04: Links & Resume PDF */}
          <section className="bg-[var(--os-card)] border-2 border-[var(--os-border)] shadow-[3px_3px_0_var(--os-shadow)]">
            <div className="px-3.5 py-2 border-b-2 border-[var(--os-border)] bg-[var(--os-titlebar)] text-[var(--os-titlebar-ink)] flex items-center justify-between font-mono-spec text-xs font-bold">
              <span>04 // LINKS &amp; RESUME PDF</span>
              <span className="text-white/75">CONTACT · RESUME</span>
            </div>
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="block space-y-1">
                  <span className="block font-mono-spec text-[11px] font-bold uppercase text-[var(--ink)]">
                    Email Address
                  </span>
                  <input
                    aria-label="Email Address"
                    type="email"
                    value={draft.links.email}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        links: { ...prev.links, email: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-xs font-mono-spec os-well text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="block font-mono-spec text-[11px] font-bold uppercase text-[var(--ink)]">
                    Revision Tag
                  </span>
                  <input
                    aria-label="Revision Tag"
                    type="text"
                    value={draft.revision}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        revision: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 text-xs font-mono-spec os-well text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="block font-mono-spec text-[11px] font-bold uppercase text-[var(--ink)]">
                    GitHub URL
                  </span>
                  <input
                    aria-label="GitHub URL"
                    type="url"
                    value={draft.links.github}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        links: { ...prev.links, github: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-xs font-mono-spec os-well text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="block font-mono-spec text-[11px] font-bold uppercase text-[var(--ink)]">
                    LinkedIn URL
                  </span>
                  <input
                    aria-label="LinkedIn URL"
                    type="url"
                    value={draft.links.linkedin}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        links: { ...prev.links, linkedin: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-xs font-mono-spec os-well text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  />
                </label>
              </div>

              <div className="pt-3 border-t-2 border-dashed border-[var(--line)] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-spec text-[11px] font-bold uppercase text-[var(--ink)]">
                    Resume PDF File
                  </span>
                  <button
                    type="button"
                    disabled={isUploadingResume}
                    onClick={() => resumeFileRef.current?.click()}
                    className="os-btn inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono-spec font-bold disabled:opacity-60"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {isUploadingResume ? 'Uploading PDF...' : 'Upload New PDF'}
                  </button>
                  <input
                    ref={resumeFileRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    className="hidden"
                    onChange={(e) => handleResumeUpload(e.target.files?.[0])}
                  />
                </div>

                <input
                  aria-label="Resume PDF Path or URL"
                  type="text"
                  value={draft.links.resumeUrl}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      links: { ...prev.links, resumeUrl: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 text-xs font-mono-spec os-well text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                />
                <p className="font-mono-spec text-[11px] text-[var(--ink-faint)]">
                  Upload a PDF locally or paste any hosted HTTPS PDF URL for Vercel deployments.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT: Sticky Live Preview */}
        <aside className="xl:col-span-5 xl:sticky xl:top-16 space-y-4">
          <div className="flex items-center justify-between gap-2 font-mono-spec text-xs font-bold">
            <span className="text-[var(--accent)]">● LIVE PUBLIC PREVIEW</span>
            <span className="px-2 py-0.5 bg-emerald-200 dark:bg-emerald-500/25 text-emerald-950 dark:text-emerald-200 border border-[var(--os-border)] text-[11px]">
              {draft.availability || 'Available'}
            </span>
          </div>

          {/* Live OPERATOR_ID.EXE Preview */}
          <div className="bg-[var(--os-card)] border-2 border-[var(--os-border)] shadow-[4px_4px_0_var(--os-shadow)]">
            <div className="px-3.5 py-2 border-b-2 border-[var(--os-border)] bg-[var(--os-titlebar)] text-[var(--os-titlebar-ink)] flex items-center justify-between font-mono-spec text-xs font-bold">
              <span>C:\PORTFOLIO\OPERATOR_ID.EXE</span>
              <span className="inline-flex items-center gap-1.5 text-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block os-led" />
                ONLINE
              </span>
            </div>
            <div className="p-3.5 flex gap-3.5 items-stretch">
              <div className="w-24 shrink-0 border-2 border-[var(--os-border)] shadow-[2px_2px_0_var(--os-shadow)] bg-[var(--os-well)] flex flex-col overflow-hidden">
                <div className="relative aspect-[3/4] flex-1 bg-[var(--os-chrome)] overflow-hidden">
                  <img
                    src={previewAvatar}
                    alt={`${draft.name || 'Operator'} preview`}
                    className="w-full h-full object-cover object-center"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 os-portrait-scanline opacity-35"
                  />
                </div>
                <div className="px-1.5 py-0.5 border-t-2 border-[var(--os-border)] bg-[var(--os-chrome)] flex items-center justify-between font-mono-spec text-[10px] font-bold">
                  <span className="truncate">{draft.avatarBadge || 'ID #001'}</span>
                  <span className="text-[var(--ink-faint)]">JPG</span>
                </div>
              </div>

              <div className="flex-1 min-w-0 flex flex-col justify-between gap-1.5 font-mono-spec text-xs">
                <div className="flex justify-between gap-2 border-b border-dashed border-[var(--line)] pb-1">
                  <span className="text-[var(--ink-faint)]">OPERATOR</span>
                  <span className="font-bold text-[var(--ink)] truncate">
                    {draft.name || '—'}
                  </span>
                </div>
                <div className="flex justify-between gap-2 border-b border-dashed border-[var(--line)] pb-1">
                  <span className="text-[var(--ink-faint)]">LOCATION</span>
                  <span className="font-bold text-[var(--ink)] truncate">
                    {draft.location || '—'}
                  </span>
                </div>
                <div className="flex justify-between gap-2 border-b border-dashed border-[var(--line)] pb-1">
                  <span className="text-[var(--ink-faint)]">RESUME</span>
                  <span className="font-bold text-[var(--accent)] truncate">
                    {previewResumeLabel}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--ink-faint)]">CONTACT</span>
                  <span className="font-bold text-[var(--accent)] truncate">
                    {draft.links.email || '—'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Live README.TXT Hero Preview */}
          <div className="bg-[var(--os-card)] border-2 border-[var(--os-border)] shadow-[4px_4px_0_var(--os-shadow)]">
            <div className="px-3.5 py-2 border-b-2 border-[var(--os-border)] bg-[var(--os-titlebar)] text-[var(--os-titlebar-ink)] flex items-center justify-between font-mono-spec text-xs font-bold">
              <span>C:\PORTFOLIO\README.TXT</span>
              <span className="text-white/75">{draft.revision || 'REV 2026'}</span>
            </div>
            <div className="p-4 space-y-3">
              <p className="font-mono-spec text-xs font-bold uppercase text-[var(--accent)]">
                &gt; {draft.typingRoles[0] || draft.role || 'Developer'}
              </p>
              <h2 className="font-pixel text-lg leading-snug text-[var(--ink)]">
                {draft.headline || 'Headline preview'}
              </h2>
              <div className="space-y-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                {draft.summary
                  .split(/\n\s*\n/)
                  .filter(Boolean)
                  .map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
              </div>
              <div className="bg-[var(--os-well)] border-2 border-dashed border-[var(--line)] px-3 py-2 space-y-1">
                <div className="font-mono-spec text-[10px] font-bold text-[var(--accent)]">
                  // CURRENT_FOCUS.TXT
                </div>
                <p className="text-xs text-[var(--ink-muted)] leading-snug">
                  {draft.currentFocus || '—'}
                </p>
              </div>
              <StarringInBox items={draft.starringIn} compact />
            </div>
          </div>
        </aside>
      </div>
    </form>
  );
}

export function AdminProfileEditor() {
  const { mutate: globalMutate } = useSWRConfig();
  const {
    data: profile,
    error,
    isLoading,
    mutate,
  } = useSWR('admin-profile', getAdminProfile, {
    revalidateOnFocus: false,
  });

  if (isLoading) {
    return (
      <div className="py-16 text-center font-mono-spec text-xs font-bold text-[var(--ink-faint)]">
        LOADING PROFILE.CFG...
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="border-2 border-rose-700 bg-rose-100 dark:bg-rose-950/60 p-4 flex items-center justify-between gap-4">
        <span className="font-mono-spec text-xs font-bold text-rose-900 dark:text-rose-200">
          Failed to load profile from the admin API.
        </span>
        <button
          type="button"
          onClick={() => mutate()}
          className="os-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-spec font-bold"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry
        </button>
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  return (
    <AdminProfileForm
      key="profile-form"
      initialProfile={profile}
      onSaved={(saved) => {
        void mutate(saved, false);
        void globalMutate(PUBLIC_PROFILE_SWR_KEY, saved, false);
      }}
    />
  );
}
