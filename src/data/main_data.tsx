export const SITE_INFO = {
  name: 'Nihit',
  tagline: 'Open Research Archive',
  navbarTagline: 'BD based research archive',
  description:
    'A digital research repository committed to preserving, cataloging, and disseminating peer-reviewed scientific literature produced across Bangladesh and global institutes.',
  location: 'Bangladesh',
  copyrightStartYear: 2025,
} as const

export const CONTACT_INFO = {
  email: 'contact@nihit.org',
  submissionsEmail: 'submissions@nihit.org',
  supportEmail: 'support@nihit.org',
  contactPath: '/contact',
} as const

export const LICENSE_INFO = {
  mitUrl: 'https://opensource.org/licenses/MIT',
  ccBy4Url: 'https://creativecommons.org/licenses/by/4.0/',
  paperSourcePath: '/license',
} as const

export const MAIN_DATA = {
  site: SITE_INFO,
  contact: CONTACT_INFO,
  licenses: LICENSE_INFO,
} as const

export default MAIN_DATA
