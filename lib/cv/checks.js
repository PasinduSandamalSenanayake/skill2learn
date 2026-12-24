/* What is filled in, and what is still missing. */
import { clean, lines } from './fonts.js';
import { hasText, isEmail, webUrl } from './layout.js';

const has = (value) => clean(value) !== '';

/** Things to fix before sending. Each has a message and the field to go to. */
export function findProblems(cv, pageCount) {
  const problems = [];
  const add = (text, field) => problems.push({ text, field });
  const p = cv.personal;

  if (!has(p.name)) add('Add your full name.', 'personal.name');
  if (!has(p.phone)) add('Add a phone number.', 'personal.phone');
  if (!has(p.email)) add('Add an email address.', 'personal.email');
  else if (!isEmail(p.email)) add('Check your email address. It looks incomplete.', 'personal.email');
  if (has(p.linkedin) && !webUrl(p.linkedin)) add('Check your LinkedIn address. It won’t open as a link.', 'personal.linkedin');
  if (has(p.website) && !webUrl(p.website)) add('Check your portfolio address. It won’t open as a link.', 'personal.website');

  const words = clean(cv.profile).split(' ').filter(Boolean).length;
  if (!words) add('Write a short profile of 3 to 5 sentences.', 'profile');
  else if (words > 120) add(`Shorten your profile. It is ${words} words; aim for under 100.`, 'profile');
  if (!has(cv.highlights) && !has(cv.skills)) add('List your main skills. Hiring software searches for them.', 'highlights');

  const paragraph = cv.expMode === 'paragraph';
  if (paragraph) {
    if (!has(cv.expText)) add('Describe your experience, internships or volunteering.', 'expText');
  } else if (!cv.experience.some(hasText)) {
    add('Add a job. If this is your first, switch to the short paragraph.', 'expMode');
  } else {
    cv.experience.forEach((job, i) => {
      if (!hasText(job)) return;
      if (!has(job.role)) add(`Add the job title for job ${i + 1}.`, `experience.${i}.role`);
      if (!has(job.from)) add(`Add dates for job ${i + 1}.`, `experience.${i}.from`);
      if (!has(job.bullets)) add(`Add at least one achievement for job ${i + 1}.`, `experience.${i}.bullets`);
    });
  }
  cv.projects.forEach((project, i) => {
    if (!hasText(project)) return;
    if (!has(project.name)) add(`Add a name for project ${i + 1}.`, `projects.${i}.name`);
    if (has(project.link) && !webUrl(project.link)) add(`Check the link for project ${i + 1}. It won’t open.`, `projects.${i}.link`);
    if (!has(project.description)) add(`Describe project ${i + 1}.`, `projects.${i}.description`);
  });
  if (!cv.education.some(hasText)) add('Add your education.', 'education.0.degree');
  cv.certificates.forEach((course, i) => {
    if (!hasText(course)) return;
    if (!has(course.name)) add(`Add a name for certificate ${i + 1}.`, `certificates.${i}.name`);
    if (has(course.link) && !webUrl(course.link)) add(`Check the link for certificate ${i + 1}. It won’t open.`, `certificates.${i}.link`);
  });
  cv.references.forEach((person, i) => {
    if (!hasText(person)) return;
    if (!has(person.name)) add(`Add a name for reference ${i + 1}.`, `references.${i}.name`);
    if (!has(person.phone) && !has(person.email)) add(`Add a phone number or email for reference ${i + 1}.`, `references.${i}.phone`);
    if (has(person.email) && !isEmail(person.email)) add(`Check the email for reference ${i + 1}. It looks incomplete.`, `references.${i}.email`);
  });
  if (pageCount > 2) {
    add(`Your CV is ${pageCount} pages. Most employers prefer one or two.`, paragraph ? 'expText' : 'experience.0.bullets');
  }
  return problems;
}

/** A short label for each part of the form, or '' when it is empty. */
export function partStates(cv) {
  const count = (n, one, many) => (n ? `${n} ${n === 1 ? one : many}` : '');
  const entries = (list, one, many) => count(cv[list].filter(hasText).length, one, many);
  const filled = (...values) => (values.some(has) ? 'Added' : '');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- showPhoto is a setting, not a detail
  const { photo, showPhoto, ...contact } = cv.personal;
  const { other, ...details } = cv.details;
  return {
    personal: filled(...Object.values(contact), photo),
    profile: filled(cv.profile),
    highlights: count(lines(cv.highlights).length, 'skill', 'skills'),
    experience: cv.expMode === 'paragraph' ? filled(cv.expText) : entries('experience', 'job', 'jobs'),
    projects: entries('projects', 'project', 'projects'),
    education: entries('education', 'entry', 'entries'),
    certificates: entries('certificates', 'certificate', 'certificates'),
    languages: filled(cv.languages, cv.skills),
    additional: filled(cv.additional),
    details: filled(...Object.values(details), ...other.map((o) => o.value)),
    declaration: cv.declare ? filled(cv.declaration) : '',
    references: entries('references', 'reference', 'references'),
  };
}
