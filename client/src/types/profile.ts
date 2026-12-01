export type StarringKind = 'education' | 'work' | 'achievement';

export interface StarringItem {
  kind: StarringKind;
  title: string;
  organization: string;
  period?: string;
  logoUrl?: string | null;
}

export interface ProfileLinks {
  email: string;
  github: string;
  linkedin: string;
  resumeUrl: string;
}

export interface SiteProfile {
  docId: string;
  revision: string;
  name: string;
  role: string;
  typingRoles: string[];
  location: string;
  availability: string;
  avatarUrl: string;
  avatarBadge: string;
  headline: string;
  summary: string;
  currentFocus: string;
  starringIn: StarringItem[];
  links: ProfileLinks;
}

export interface ResumeUploadResponse {
  resumeUrl: string;
  originalName: string;
}
