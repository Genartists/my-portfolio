export const DEFAULT_PROFILE = {
  docId: 'PORTFOLIO-OS-01',
  revision: 'REV 2026.11',
  name: 'Harry Le',
  role: 'Full-Stack Software Developer',
  typingRoles: [
    'Full-Stack Software Developer',
    'TypeScript & React Builder',
    'Node.js & PostgreSQL Engineer',
    'Open to Co-op Opportunities',
  ],
  location: 'Toronto, Ontario',
  availability: 'Available for Opportunities',
  avatarUrl: '/avatar.jpg',
  avatarBadge: 'ID #001',
  headline: 'Welcome to my personal spaces!',
  summary: [
    "I'm Harry — a Computer Programming student at Humber who builds full-stack web apps and has a soft spot for turning ideas into things people can actually click around in. Given the chance, I'll happily lose an entire weekend tuning a retro desktop UI or poking at a shiny new API just to see what happens (go ahead, click around TERMINAL.BAT on the right — I won't judge).",
    "I've built AI movie trackers, full-stack banking apps, live music charts, and competed under the clock as a Skills Ontario Coding Finalist — somehow, no matter what I start with, I always end up deep in a code editor with way too many terminal tabs open.",
    "When I'm not coding, you can usually catch me hitting the gym or getting lost in a good movie.",
  ].join('\n\n'),
  currentFocus:
    'Shipping TypeScript, React, Express, and PostgreSQL builds with strong automated test coverage, and actively looking for software engineering & co-op roles in Toronto.',
  starringIn: [
    {
      kind: 'education',
      title: 'Computer Programming & Analysis',
      organization: 'Humber Polytechnic',
      period: 'Expected 2027',
      logoUrl: null,
    },
    {
      kind: 'achievement',
      title: 'Skills Ontario Coding Finalist',
      organization: 'Top 9 Provincial · Java',
      period: 'May 2025',
      logoUrl: null,
    },
  ],
  links: {
    email: 'hl.lehaof@gmail.com',
    github: 'https://github.com/Genartists',
    linkedin: 'https://www.linkedin.com/in/haophle/',
    resumeUrl: '/HarryLe_Resume.pdf',
  },
};

function cleanString(value, fallback = '') {
  if (typeof value !== 'string') return fallback;
  return value.trim();
}

function isSafeUrlOrPath(value) {
  if (!value) return true;
  if (value.startsWith('/')) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const VALID_STARRING_KINDS = new Set(['education', 'work', 'achievement']);

function sanitizeStarringItem(item) {
  const kind = VALID_STARRING_KINDS.has(item?.kind) ? item.kind : 'work';
  const title = cleanString(item?.title);
  const organization = cleanString(item?.organization);
  const period = cleanString(item?.period);
  const rawLogo = cleanString(item?.logoUrl);
  const logoUrl = rawLogo && isSafeUrlOrPath(rawLogo) ? rawLogo : null;
  return {
    kind,
    title,
    organization,
    ...(period ? { period } : {}),
    logoUrl,
  };
}

export function normalizeStoredProfile(raw) {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_PROFILE };

  const typingRoles = Array.isArray(raw.typingRoles)
    ? raw.typingRoles
        .map((item) => (typeof item === 'string' ? item.trim() : ''))
        .filter(Boolean)
    : DEFAULT_PROFILE.typingRoles;

  const starringIn = Array.isArray(raw.starringIn)
    ? raw.starringIn
        .slice(0, 6)
        .map(sanitizeStarringItem)
        .filter((item) => item.title || item.organization)
    : DEFAULT_PROFILE.starringIn;

  const rawLinks = raw.links && typeof raw.links === 'object' ? raw.links : {};

  return {
    docId: cleanString(raw.docId, DEFAULT_PROFILE.docId) || DEFAULT_PROFILE.docId,
    revision: cleanString(raw.revision, DEFAULT_PROFILE.revision) || DEFAULT_PROFILE.revision,
    name: cleanString(raw.name, DEFAULT_PROFILE.name) || DEFAULT_PROFILE.name,
    role: cleanString(raw.role, DEFAULT_PROFILE.role) || DEFAULT_PROFILE.role,
    typingRoles: typingRoles.length > 0 ? typingRoles : DEFAULT_PROFILE.typingRoles,
    location: cleanString(raw.location, DEFAULT_PROFILE.location) || DEFAULT_PROFILE.location,
    availability:
      cleanString(raw.availability, DEFAULT_PROFILE.availability) || DEFAULT_PROFILE.availability,
    avatarUrl: cleanString(raw.avatarUrl, DEFAULT_PROFILE.avatarUrl) || DEFAULT_PROFILE.avatarUrl,
    avatarBadge:
      cleanString(raw.avatarBadge, DEFAULT_PROFILE.avatarBadge) || DEFAULT_PROFILE.avatarBadge,
    headline: cleanString(raw.headline, DEFAULT_PROFILE.headline) || DEFAULT_PROFILE.headline,
    summary: cleanString(raw.summary, DEFAULT_PROFILE.summary) || DEFAULT_PROFILE.summary,
    currentFocus:
      cleanString(raw.currentFocus, DEFAULT_PROFILE.currentFocus) || DEFAULT_PROFILE.currentFocus,
    starringIn: starringIn.length > 0 ? starringIn : DEFAULT_PROFILE.starringIn,
    links: {
      email: cleanString(rawLinks.email, DEFAULT_PROFILE.links.email) || DEFAULT_PROFILE.links.email,
      github:
        cleanString(rawLinks.github, DEFAULT_PROFILE.links.github) || DEFAULT_PROFILE.links.github,
      linkedin:
        cleanString(rawLinks.linkedin, DEFAULT_PROFILE.links.linkedin) ||
        DEFAULT_PROFILE.links.linkedin,
      resumeUrl:
        cleanString(rawLinks.resumeUrl, DEFAULT_PROFILE.links.resumeUrl) ||
        DEFAULT_PROFILE.links.resumeUrl,
    },
  };
}

export function validateProfilePayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Profile payload must be a JSON object' };
  }

  const name = cleanString(body.name);
  const headline = cleanString(body.headline);
  const summary = cleanString(body.summary);

  if (!name) {
    return { error: 'Display name is required' };
  }
  if (!headline) {
    return { error: 'Hero headline is required' };
  }
  if (!summary) {
    return { error: 'Bio summary is required' };
  }

  const avatarUrl = cleanString(body.avatarUrl) || DEFAULT_PROFILE.avatarUrl;
  if (!isSafeUrlOrPath(avatarUrl)) {
    return { error: 'Avatar URL must be a relative path (/...) or http(s) URL' };
  }

  const rawLinks = body.links && typeof body.links === 'object' ? body.links : {};
  const email = cleanString(rawLinks.email) || DEFAULT_PROFILE.links.email;
  const github = cleanString(rawLinks.github) || DEFAULT_PROFILE.links.github;
  const linkedin = cleanString(rawLinks.linkedin) || DEFAULT_PROFILE.links.linkedin;
  const resumeUrl = cleanString(rawLinks.resumeUrl) || DEFAULT_PROFILE.links.resumeUrl;

  if (!isSafeUrlOrPath(github)) {
    return { error: 'GitHub URL must be a valid http(s) URL' };
  }
  if (!isSafeUrlOrPath(linkedin)) {
    return { error: 'LinkedIn URL must be a valid http(s) URL' };
  }
  if (!isSafeUrlOrPath(resumeUrl)) {
    return { error: 'Resume URL must be a relative path (/...) or http(s) URL' };
  }

  const typingRoles = Array.isArray(body.typingRoles)
    ? body.typingRoles
        .map((item) => (typeof item === 'string' ? item.trim() : ''))
        .filter(Boolean)
        .slice(0, 12)
    : DEFAULT_PROFILE.typingRoles;

  if (typingRoles.length === 0) {
    return { error: 'At least one typing role phrase is required' };
  }

  const starringIn = Array.isArray(body.starringIn)
    ? body.starringIn
        .slice(0, 6)
        .map(sanitizeStarringItem)
        .filter((item) => item.title && item.organization)
    : DEFAULT_PROFILE.starringIn;

  if (starringIn.length === 0) {
    return { error: 'At least one Starring In entry (title and organization) is required' };
  }

  const data = {
    docId: cleanString(body.docId) || DEFAULT_PROFILE.docId,
    revision: cleanString(body.revision) || DEFAULT_PROFILE.revision,
    name,
    role: cleanString(body.role) || DEFAULT_PROFILE.role,
    typingRoles,
    location: cleanString(body.location) || DEFAULT_PROFILE.location,
    availability: cleanString(body.availability) || DEFAULT_PROFILE.availability,
    avatarUrl,
    avatarBadge: cleanString(body.avatarBadge) || DEFAULT_PROFILE.avatarBadge,
    headline,
    summary,
    currentFocus: cleanString(body.currentFocus) || DEFAULT_PROFILE.currentFocus,
    starringIn,
    links: {
      email,
      github,
      linkedin,
      resumeUrl,
    },
  };

  return { data };
}
