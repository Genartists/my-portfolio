/**
 * Centralized profile copy for the Technical Broadsheet portfolio.
 * Customize any text, links, specs, or credentials here in one place.
 */
export interface NavSection {
  id: string;
  code: string;
  label: string;
}

export const PORTFOLIO_SECTIONS: NavSection[] = [
  { id: 'overview', code: '00', label: 'OVERVIEW' },
  { id: 'projects', code: '01', label: 'PROJECTS' },
  { id: 'specs', code: '02', label: 'SYSTEM SPECS' },
  { id: 'credentials', code: '03', label: 'CREDENTIALS' },
  { id: 'contact', code: '04', label: 'CONTACT' },
];

export interface SpecGroup {
  code: string;
  label: string;
  items: string[];
  notes: string;
}

export interface CredentialItem {
  code: string;
  period: string;
  title: string;
  organization: string;
  highlights: string[];
}

export const PROFILE = {
  docId: 'PORTFOLIO-SPEC-01',
  revision: 'REV 2026.11',
  name: 'Harry Le',
  role: 'Full-Stack Software Developer',
  location: 'Toronto, Ontario',
  availability: 'Available for Opportunities',
  headline: 'Building resilient full-stack systems with editorial clarity.',
  summary:
    'Software developer focused on clean APIs, relational data modeling, and responsive web interfaces. Replace this short overview in client/src/config/profile.ts with your own introduction.',
  metrics: [
    { label: 'Focus', value: 'Full-Stack & APIs' },
    { label: 'Primary Stack', value: 'TS · Node · SQL' },
    { label: 'Status', value: 'Open to Roles' },
  ],
  links: {
    email: 'hl.lehaof@gmail.com',
    github: 'https://github.com/Genartists',
    linkedin: 'https://www.linkedin.com/in/haophle/',
    resumeUrl: '#',
  },
  specGroups: [
    {
      code: 'SPEC-01',
      label: 'Languages',
      items: ['TypeScript', 'JavaScript', 'Java', 'Python', 'SQL'],
      notes: 'Typed web apps, backend services, and algorithmic problem solving.',
    },
    {
      code: 'SPEC-02',
      label: 'Frontend & UI',
      items: ['React', 'Tailwind CSS', 'Vite', 'SWR', 'HTML / CSS'],
      notes: 'Accessible, responsive interfaces backed by clean client caching.',
    },
    {
      code: 'SPEC-03',
      label: 'Backend & APIs',
      items: ['Node.js', 'Express.js', 'REST APIs', 'JWT Auth', 'Docker'],
      notes: 'Validated endpoints, relational persistence, and containerized local dev.',
    },
    {
      code: 'SPEC-04',
      label: 'Databases & Tooling',
      items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Git', 'Playwright'],
      notes: 'Schema design, parameterized SQL, version control, and E2E testing.',
    },
  ] satisfies SpecGroup[],
  credentials: [
    {
      code: 'EDU-01',
      period: '2024 — 2027',
      title: 'Your Degree or Diploma Program',
      organization: 'Your Institution · City',
      highlights: [
        'Highlight GPA, honours, or academic standing here.',
        'Key coursework: Data Structures & Algorithms, System Design, Database Programming.',
      ],
    },
    {
      code: 'ACH-01',
      period: '2025',
      title: 'Featured Award or Certification',
      organization: 'Competition or Issuing Body',
      highlights: [
        'Add a brief one-line outcome or placement detail you want reviewers to notice.',
      ],
    },
  ] satisfies CredentialItem[],
} as const;
