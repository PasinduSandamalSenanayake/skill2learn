/* The shape of a CV, and how drafts are checked, saved and read back. */
import { SECTION_ORDER, TEMPLATES, jpegInfo, sectionOrder } from './layout.js';

const STORE_KEY = 'cv-builder-draft';

export const LAYOUTS = [
  { value: 'classic', label: 'Classic' },
  { value: 'formal', label: 'Formal' },
  { value: 'compact', label: 'Compact' },
];

export const ACCENTS = [
  { value: '#1f5fa8', label: 'Blue' },
  { value: '#1c6448', label: 'Green' },
  { value: '#7d2340', label: 'Maroon' },
  { value: '#1c1f24', label: 'Black' },
];

const BLANK_ENTRIES = {
  experience: { role: '', company: '', location: '', from: '', to: '', bullets: '' },
  projects: { name: '', link: '', description: '' },
  education: { degree: '', institution: '', dates: '', details: '' },
  certificates: { name: '', issuer: '', link: '' },
  references: { name: '', position: '', company: '', phone: '', email: '' },
};
export const blankEntry = (list) => ({ ...BLANK_ENTRIES[list] });

export const blankCv = (settings) => ({
  app: 'cv-builder',
  version: 1,
  settings: settings || { template: 'classic', accent: ACCENTS[0].value, order: [...SECTION_ORDER] },
  personal: { name: '', suffix: '', title: '', phone: '', email: '', linkedin: '', location: '', website: '', photo: '', showPhoto: false },
  profile: '',
  highlights: '',
  expMode: 'structured', // or 'paragraph'
  expText: '',
  experience: [blankEntry('experience')],
  projects: [blankEntry('projects')],
  education: [blankEntry('education')],
  certificates: [blankEntry('certificates')],
  languages: '',
  skills: '',
  additional: '',
  details: {
    name: '', dob: '', age: '', sex: '', nationality: '', marital: '',
    other: [{ label: '', value: '' }, { label: '', value: '' }, { label: '', value: '' }],
  },
  declare: false,
  declaration: 'I declare that the information given above is true and accurate to the best of my knowledge.',
  references: [blankEntry('references')],
});

/** True when nothing has been filled in. The chosen layout, colour and order don't count. */
export const isBlank = (cv) => JSON.stringify(cv) === JSON.stringify(blankCv(cv.settings));

/** Older drafts have a year for each course, where the link is now. Keep it with the issuer. */
const withoutYear = (course) => (course?.year ? { ...course, issuer: [course.issuer, course.year].filter(Boolean).join(', ') } : course);

/** Copy known fields from a saved draft; ignore anything missing or malformed. */
export function fromDraft(saved) {
  const copy = (shape, value) => {
    if (Array.isArray(shape)) return shape.map((item, i) => copy(item, Array.isArray(value) ? value[i] : undefined));
    if (typeof shape === 'object') {
      const source = value && typeof value === 'object' ? value : {};
      return Object.fromEntries(Object.keys(shape).map((key) => [key, copy(shape[key], source[key])]));
    }
    if (typeof shape === 'string' && typeof value === 'number') return String(value);
    return typeof value === typeof shape ? value : shape;
  };

  const cv = copy(blankCv(), saved);
  for (const list in BLANK_ENTRIES) {
    const entries = Array.isArray(saved[list]) ? saved[list].slice(0, 60) : [];
    cv[list] = entries.length ? entries.map((entry) => copy(blankEntry(list), list === 'certificates' ? withoutYear(entry) : entry)) : [blankEntry(list)];
  }
  if (!Object.hasOwn(TEMPLATES, cv.settings.template)) cv.settings.template = 'classic';
  if (!ACCENTS.some((accent) => accent.value === cv.settings.accent)) cv.settings.accent = ACCENTS[0].value;
  cv.settings.order = sectionOrder(saved.settings?.order);
  if (!['structured', 'paragraph'].includes(cv.expMode)) cv.expMode = 'structured';
  if (!jpegInfo(cv.personal.photo)) {
    cv.personal.photo = '';
    cv.personal.showPhoto = false;
  }
  return cv;
}

/** Read a draft file's text. Returns null if it isn't one of ours. */
export function parseDraft(text) {
  try {
    const saved = JSON.parse(text);
    return saved && saved.app === 'cv-builder' ? fromDraft(saved) : null;
  } catch {
    return null;
  }
}

/** The CV kept in this browser from last time, or null. */
export function readSaved() {
  try {
    return parseDraft(localStorage.getItem(STORE_KEY));
  } catch {
    return null;
  }
}

/** Keep the CV in this browser. Returns a short note to show the person. */
export function writeSaved(cv) {
  try {
    const text = JSON.stringify(cv);
    if (text === JSON.stringify(blankCv())) localStorage.removeItem(STORE_KEY);
    else localStorage.setItem(STORE_KEY, text);
    return isBlank(cv) ? '' : 'Saved in this browser';
  } catch {
    return 'This browser can’t keep your work. Use Save draft.';
  }
}

/** Read or change a value by its path, such as "experience.0.role". */
export const getIn = (object, path) => path.split('.').reduce((at, key) => at[key], object);
export function setIn(object, path, value) {
  const [key, ...rest] = Array.isArray(path) ? path : path.split('.');
  const copy = Array.isArray(object) ? [...object] : { ...object };
  copy[key] = rest.length ? setIn(object[key], rest, value) : value;
  return copy;
}

export const EXAMPLE = {
  personal: {
    name: 'Nimali Perera', suffix: 'MBA, ACMA', title: 'Finance Manager', phone: '+94 11 000 0000',
    email: 'nimali.perera@example.com', linkedin: 'linkedin.com/in/example', website: 'example.com/portfolio', location: 'Colombo, Sri Lanka',
  },
  profile: 'Finance manager with nine years of experience in manufacturing and retail. Leads month-end reporting, budgeting and cash flow planning for companies with up to 400 employees.',
  highlights: 'Budgeting and forecasting\nMonth-end and statutory reporting\nTeam leadership',
  experience: [
    { role: 'Finance Manager', company: 'Example Garments (Pvt) Ltd', location: 'Colombo', from: 'Jan 2021', to: 'Present', bullets: 'Cut month-end closing from nine days to four by automating bank and supplier reconciliations\nBuilt a weekly cash forecast that reduced overdraft costs by 18%' },
    { role: 'Senior Accountant', company: 'Sample Retail Group', location: 'Kandy', from: 'Jun 2016', to: 'Dec 2020', bullets: 'Prepared monthly accounts for 14 branches\nMoved stock valuation from spreadsheets to the group’s ERP system' },
  ],
  projects: [
    { name: 'Branch Cash Dashboard', link: 'example.com/cash-dashboard', description: 'Power BI dashboard that shows daily cash for 14 branches in one view.' },
  ],
  education: [
    { degree: 'MBA in Finance', institution: 'Example University', dates: '2018 – 2020', details: '' },
  ],
  certificates: [{ name: 'Data Analysis with Power BI', issuer: 'Example Institute', link: 'example.com/certificate' }],
  references: [
    { name: 'Kamal Silva', position: 'Finance Director', company: 'Example Garments (Pvt) Ltd', phone: '+94 11 000 0001', email: 'kamal.silva@example.com' },
  ],
  languages: 'English (fluent)\nSinhala (native)\nTamil (basic)',
  skills: 'Microsoft Excel\nPower BI\nSQL\nSAP',
};
