export interface NavRoute {
  to: string;
  label: string;
  file: string;
}

export const OS_DOC_ID = 'PORTFOLIO-OS-01';

export const PORTFOLIO_NAV: NavRoute[] = [
  { to: '/', label: 'OVERVIEW', file: 'README.TXT' },
  { to: '/projects', label: 'PROJECTS', file: 'PROJECTS.DIR' },
  { to: '/resume', label: 'RESUME', file: 'RESUME.PDF' },
  { to: '/contact', label: 'CONTACT', file: 'CONTACT.MSG' },
];
