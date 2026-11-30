/**
 * Centralized profile copy for PORTFOLIO_OS.
 * Customize any text, links, or resume file path here in one place.
 */
export interface NavRoute {
  to: string;
  label: string;
  file: string;
}

export const PORTFOLIO_NAV: NavRoute[] = [
  { to: '/', label: 'OVERVIEW', file: 'README.TXT' },
  { to: '/projects', label: 'PROJECTS', file: 'PROJECTS.DIR' },
  { to: '/resume', label: 'RESUME', file: 'RESUME.PDF' },
  { to: '/contact', label: 'CONTACT', file: 'CONTACT.MSG' },
];

export const PROFILE = {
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
    "I'm Harry — a Tech nerd who love to explore new tech things and has a soft spot for turning ideas into things people can actually click around in. I'll always happily lose an entire weekend tuning learning about new tech stuff or experiment new stuff just to see what happens.",
    "Skills Ontario Coding Finalist somehow, no matter what I start with, I always end up deep in a code editor with way too many terminal tabs open.",
    "When I'm not coding, you can usually catch me hitting the gym or getting lost in a good movie.",
  ].join('\n\n'),
  currentFocus:
    'Shipping TypeScript, React, Express, and PostgreSQL builds with strong automated test coverage, and actively looking for software engineering & co-op roles in Toronto.',
  metrics: [
    { label: 'Focus', value: 'Full-Stack & APIs' },
    { label: 'Primary Stack', value: 'TS · Node · SQL' },
    { label: 'Status', value: 'Open to Roles' },
  ],
  links: {
    email: 'hl.lehaof@gmail.com',
    github: 'https://github.com/Genartists',
    linkedin: 'https://www.linkedin.com/in/haophle/',
    resumeUrl: '/HarryLe_Resume.pdf',
  },
} as const;
