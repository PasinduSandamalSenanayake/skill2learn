/*
 * Turns CV data into pages of positioned text, lines and images.
 *
 * Both the on-screen preview (components/Sheet.jsx) and the PDF (pdf.js) draw the
 * result of layoutCv(), which is why they always match. Units are points, with y
 * measured down from the top of an A4 page.
 */
import { clean, encode, lines, textWidth } from './fonts.js';

export const PAGE = { w: 595.28, h: 841.89 };

const INK = '#1c1f24';
const SOFT = '#4d545e';
const RULE = '#9aa1ab';
const LINK = '#0b57d0'; // links are always blue and underlined
const PHOTO = { w: 72, h: 86.4 };

// Change sizes, margins and spacing of each CV layout here.
export const TEMPLATES = {
  classic: {
    regular: 'sans', bold: 'sansBold', second: 'sans',
    size: 9.75, lead: 1.42, marginX: 46, marginTop: 42, marginBottom: 42,
    name: 23, title: 10.5, sectionGap: 11, entryGap: 8, skills: 'bullets',
    heading: { size: 9.75, upper: true, track: 0.45, rule: 'above' },
  },
  formal: {
    regular: 'serif', bold: 'serifBold', second: 'serifItalic',
    size: 11, lead: 1.32, marginX: 56, marginTop: 48, marginBottom: 48,
    name: 24, title: 12, sectionGap: 12, entryGap: 8, skills: 'bullets',
    heading: { size: 11, upper: true, track: 0.5, rule: 'below' },
  },
  compact: {
    regular: 'sans', bold: 'sansBold', second: 'sans',
    size: 9, lead: 1.34, marginX: 40, marginTop: 34, marginBottom: 34,
    name: 19, title: 10.5, sectionGap: 8, entryGap: 5, skills: 'inline',
    heading: { size: 10.5, upper: false, track: 0, rule: 'below' },
  },
};

/* ---------- text wrapping ---------- */

const runWidth = (text, run) => textWidth(text, run.font, run.size, run.track);

/** Break styled runs into lines no wider than max. */
function wrap(runs, max) {
  const clusters = []; // pieces that must stay together on a line
  let space = false;
  for (const run of runs) {
    for (const piece of run.text.split(/( +)/)) {
      if (!piece) continue;
      if (piece[0] === ' ') { space = true; continue; }
      for (const text of splitLong(piece, run, max)) {
        const word = { text, run, w: runWidth(text, run) };
        const glued = clusters.length && !space && text === piece;
        if (glued) clusters[clusters.length - 1].words.push(word);
        else clusters.push({ words: [word], space });
        space = false;
      }
    }
  }

  const wrapped = [];
  let line = { parts: [], w: 0 };
  for (const cluster of clusters) {
    const w = cluster.words.reduce((sum, word) => sum + word.w, 0);
    let last = line.parts[line.parts.length - 1];
    let gap = last && cluster.space ? runWidth(' ', last.run) : 0;
    if (last && line.w + gap + w > max + 0.01) {
      wrapped.push(line);
      line = { parts: [], w: 0 };
      last = null;
      gap = 0;
    }
    if (gap) { last.text += ' '; last.w += gap; line.w += gap; }
    for (const word of cluster.words) {
      last = line.parts[line.parts.length - 1];
      if (last && last.run === word.run) { last.text += word.text; last.w += word.w; }
      else line.parts.push({ text: word.text, run: word.run, x: line.w, w: word.w });
      line.w += word.w;
    }
  }
  if (line.parts.length) wrapped.push(line);
  return wrapped;
}

/** Cut a word that is wider than the column, such as a long web address. */
function splitLong(word, run, max) {
  if (runWidth(word, run) <= max) return [word];
  const out = [];
  let part = '';
  for (const ch of word) {
    if (part && runWidth(part + ch, run) > max) { out.push(part); part = ''; }
    part += ch;
  }
  if (part) out.push(part);
  return out;
}

/** Text primitives for one wrapped line, with an underline below any link. */
function drawLine(line, x, top, h, align, width) {
  const offset = align === 'center' ? (width - line.w) / 2 : align === 'right' ? width - line.w : 0;
  return line.parts.flatMap(({ text, run, x: dx, w }) => {
    const item = {
      t: 'text', x: x + offset + dx, y: top + (h + run.size * 0.7) / 2, w,
      text: text.replace(/\u00a0/g, ' '),
      font: run.font, size: run.size, color: run.color, track: run.track || 0, link: run.link || '',
    };
    if (!item.link) return [item];
    const y = item.y + run.size * 0.13;
    return [item, { t: 'line', x1: item.x, y1: y, x2: item.x + w, y2: y, w: run.size * 0.06, color: run.color }];
  });
}

/* ---------- small data helpers ---------- */

const BULLET = /^(?:[\u2022*\u00b7]|[-\u2013\u2014](?=\s))\s*/;
const stripBullet = (s) => s.replace(BULLET, '');
/** Keep a short item, such as "Power BI", together on one line. */
const unbroken = (s) => (s.length <= 36 ? s.replace(/ /g, '\u00a0') : s);
const joined = (parts, sep) => parts.map(clean).filter(Boolean).join(sep);

/** A safe http(s) address, or '' when the text cannot be one. */
export function webUrl(value) {
  const text = clean(value);
  if (!text || /\s/.test(text)) return '';
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : 'https://' + text);
    return url.hostname.includes('.') && !url.username ? url.href : '';
  } catch {
    return '';
  }
}
const shortUrl = (value) => clean(value).replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');

export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(clean(value));

/** True when an entry (a job, degree or certificate) has anything in it. */
export const hasText = (entry) => Object.values(entry).some((v) => typeof v === 'string' && clean(v));

function contactItems(p) {
  const items = [];
  const phone = clean(p.phone);
  const email = clean(p.email);
  if (phone) items.push({ text: phone });
  if (email) items.push({ text: email, link: isEmail(email) ? 'mailto:' + email : '' });
  for (const [label, value] of [['LinkedIn', p.linkedin], ['Portfolio', p.website]]) {
    const link = webUrl(value);
    if (link) items.push({ text: label, link });
    else if (clean(value)) items.push({ text: shortUrl(value) }); // not a working address, so show what was typed
  }
  if (clean(p.location)) items.push({ text: clean(p.location) });
  return items;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function formatDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return m && MONTHS[m[2] - 1] ? `${Number(m[3])} ${MONTHS[m[2] - 1]} ${m[1]}` : clean(iso);
}

/** Read size and channel count from JPEG data, or null if it is not one. */
export function jpegInfo(dataUrl) {
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/]+=*)$/.exec(dataUrl || '');
  if (!m) return null;
  let raw;
  try { raw = atob(m[1]); } catch { return null; }
  const bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0));
  let i = 2;
  while (i + 9 < bytes.length) {
    if (bytes[i] !== 0xff) return null;
    const marker = bytes[i + 1];
    if (marker >= 0xc0 && marker <= 0xc2) {
      const info = { bytes, h: (bytes[i + 5] << 8) | bytes[i + 6], w: (bytes[i + 7] << 8) | bytes[i + 8], channels: bytes[i + 9] };
      return info.w && info.h && (info.channels === 3 || info.channels === 1) ? info : null;
    }
    i += 2 + ((bytes[i + 2] << 8) | bytes[i + 3]);
  }
  return null;
}

/* ---------- the CV ---------- */

/** Everything below the header, in the usual order. Each person can rearrange it. */
export const SECTION_ORDER = [
  'profile', 'highlights', 'experience', 'projects', 'education', 'certificates',
  'languages', 'additional', 'details', 'declaration', 'references',
];

/** A saved order made safe: every section once. Any it doesn't mention goes after its usual neighbour. */
export function sectionOrder(saved) {
  const order = Array.isArray(saved) ? [...new Set(saved)].filter((key) => SECTION_ORDER.includes(key)) : [];
  SECTION_ORDER.forEach((key, i) => {
    if (!order.includes(key)) order.splice(i ? order.indexOf(SECTION_ORDER[i - 1]) + 1 : 0, 0, key);
  });
  return order;
}

export function layoutCv(data) {
  const st = TEMPLATES[data.settings.template] || TEMPLATES.classic;
  const accent = data.settings.accent;
  const L = st.marginX;
  const W = PAGE.w - st.marginX * 2;
  const rows = []; // each row: { gap, h, prims, keep } where keep means "stay with the next row"

  const run = (text, over) => Object.assign({ text, font: st.regular, size: st.size, color: over && over.link ? LINK : INK, track: 0, link: '' }, over);
  const bold = (text, over) => run(text, Object.assign({ font: st.bold }, over));

  function paragraph(runs, options) {
    const o = Object.assign({ x: 0, gap: 0, keepNext: false, bullet: false }, options);
    const indent = o.bullet ? st.size * 1.15 : 0;
    const wrapped = wrap(runs, W - o.x - indent);
    const h = st.size * st.lead;
    wrapped.forEach((line, i) => {
      const prims = drawLine(line, L + o.x + indent, 0, h);
      if (o.bullet && i === 0) prims.unshift(...drawLine(wrap([run('\u2022')], W)[0], L + o.x + 2, 0, h));
      // Never leave a single line of a paragraph alone on a page.
      const keep = i < wrapped.length - 1 ? i === 0 || i === wrapped.length - 2 : o.keepNext;
      rows.push({ gap: i ? 0 : o.gap, h, prims, keep });
    });
  }

  const dated = (text) => [run(text, { color: SOFT })];

  /** Text on the left, with dates or other runs on the right of the same line. */
  function titleLine(runs, rightRuns, o) {
    const h = st.size * st.lead;
    const right = wrap(rightRuns, W * 0.45);
    const rightW = right.reduce((max, line) => Math.max(max, line.w), 0);
    const left = wrap(runs, W - (rightW ? rightW + 14 : 0));
    const count = Math.max(left.length, right.length);
    for (let i = 0; i < count; i++) {
      const prims = [];
      if (left[i]) prims.push(...drawLine(left[i], L, 0, h));
      if (right[i]) prims.push(...drawLine(right[i], L, 0, h, 'right', W));
      rows.push({ gap: i ? 0 : o.gap, h, prims, keep: i === count - 1 ? o.keepNext : true });
    }
  }

  /** Free text: one paragraph per line, with lines starting "-" as bullets. */
  function textLines(value) {
    lines(value).forEach((line, i) => {
      const bullet = BULLET.test(line);
      const text = bullet ? stripBullet(line) : line;
      if (text) paragraph([run(text)], { bullet, gap: i ? 1.5 : 0 });
    });
  }

  function bullets(items) {
    items.map(stripBullet).filter(Boolean).forEach((text, i) => paragraph([run(text)], { bullet: true, gap: i ? 0.8 : 0 }));
  }

  function inline(items) {
    const list = items.map(stripBullet).filter(Boolean).map(unbroken);
    // A no-break space keeps each divider on the line of the item before it.
    const text = list.map((item, i) => (i < list.length - 1 ? item + '\u00a0\u00a0|\u00a0' : item)).join(' ');
    if (text) paragraph([run(text)]);
  }

  let sections = 0;
  function section(title, fill) {
    const start = rows.length;
    const hd = st.heading;
    const line = wrap([bold(hd.upper ? title.toUpperCase() : title, { size: hd.size, track: hd.track, color: accent })], W)[0];
    const textH = hd.size * 1.3;
    const prims = [];
    let h;
    let divider = 0; // space taken by a line above the heading
    if (hd.rule === 'above') {
      const ruled = sections > 0; // the header already ends in a rule
      if (ruled) prims.push({ t: 'line', x1: L, y1: 0, x2: L + W, y2: 0, w: 0.6, color: RULE });
      divider = ruled ? 8 : 0;
      prims.push(...drawLine(line, L, divider, textH));
      h = divider + textH + 3;
    } else {
      prims.push(...drawLine(line, L, 0, textH));
      prims.push({ t: 'line', x1: L, y1: textH + 1.5, x2: L + W, y2: textH + 1.5, w: 0.6, color: RULE });
      h = textH + 5.5;
    }
    rows.push({ gap: st.sectionGap, h, prims, keep: true, divider });
    fill();
    if (rows.length === start + 1) rows.length = start; // nothing to show: drop the heading
    else sections++;
  }

  /* header */
  const p = data.personal;
  const name = clean(p.name);
  const photo = p.showPhoto ? jpegInfo(p.photo) : null;
  const contacts = contactItems(p);
  rows.push(header());

  function header() {
    const prims = [];
    const centered = st === TEMPLATES.formal;
    const sideContact = st === TEMPLATES.classic;
    const avail = W - (photo ? PHOTO.w + 18 : 0);
    const contactSize = st.size - (sideContact ? 0.75 : 0.25);

    let contactLines = [];
    let contactW = 0;
    if (sideContact) {
      contactLines = contacts.flatMap((c) => wrap([run(c.text, { size: contactSize, link: c.link })], avail * 0.42));
      contactW = contactLines.reduce((max, line) => Math.max(max, line.w), 0);
    } else if (contacts.length) {
      contactLines = wrap(contacts.flatMap((c, i) => [
        run(unbroken(c.text), { size: contactSize, link: c.link }),
        run(i < contacts.length - 1 ? '\u00a0\u00a0|\u00a0 ' : '', { size: contactSize, color: SOFT }),
      ]), avail);
    }

    const mainW = avail - (contactW ? contactW + 20 : 0);
    const [first = 'Your name', ...others] = lines(p.name);
    const nameLines = [first, others.join(' ')].filter(Boolean); // one or two, as typed
    let nameSize = st.name;
    while (nameSize > st.name * 0.7 && nameLines.some((line) => textWidth(line, st.bold, nameSize) > mainW)) nameSize -= 0.5;

    let y = 0;
    const stack = (one, lead) => {
      for (const line of wrap([one], mainW)) {
        prims.push(...drawLine(line, L, y, one.size * lead, centered ? 'center' : 'left', mainW));
        y += one.size * lead;
      }
    };
    for (const line of nameLines) stack(bold(line, { size: nameSize, color: name ? INK : '#a3a9b1' }), 1.2);
    if (clean(p.suffix)) stack(run(clean(p.suffix), { size: st.title - 0.5 }), 1.4);
    if (clean(p.title)) stack(run(clean(p.title), { size: st.title, color: centered ? INK : SOFT }), 1.45);

    if (sideContact) {
      let cy = 3;
      for (const line of contactLines) {
        prims.push(...drawLine(line, L + avail - contactW, cy, contactSize * 1.5, 'right', contactW));
        cy += contactSize * 1.5;
      }
      y = Math.max(y, cy);
    } else if (contactLines.length) {
      y += 2;
      for (const line of contactLines) {
        prims.push(...drawLine(line, L, y, contactSize * 1.45, centered ? 'center' : 'left', avail));
        y += contactSize * 1.45;
      }
    }

    if (photo) {
      const scale = Math.min(PHOTO.w / photo.w, PHOTO.h / photo.h); // fit without stretching
      const w = photo.w * scale;
      const h = photo.h * scale;
      prims.push({ t: 'image', x: L + W - w, y: 0, w, h, src: p.photo, info: photo });
      y = Math.max(y, h);
    }
    if (st.heading.rule === 'above') {
      y += 8;
      prims.push({ t: 'line', x1: L, y1: y, x2: L + W, y2: y, w: 1.3, color: INK });
    }
    return { gap: 0, h: y + 1, prims, keep: false };
  }

  /* sections, in the order this person has chosen */
  const draw = {
    profile() {
      section('Profile', () => textLines(data.profile));
    },
    highlights() {
      section('Key Skills', () => {
        const items = lines(data.highlights);
        if (st.skills === 'inline') inline(items);
        else bullets(items);
      });
    },
    experience() {
      if (data.expMode === 'paragraph') {
        section('Experience', () => textLines(data.expText));
      } else {
        section('Work Experience', () => {
          data.experience.filter(hasText).forEach((job, i) => {
            const role = clean(job.role);
            const company = clean(job.company);
            const dates = joined([job.from, job.to], ' \u2013 ');
            const points = lines(job.bullets);
            const second = role ? joined([company, job.location], ', ') : clean(job.location);
            titleLine([bold(role || company || 'Role')], dated(dates), { gap: i ? st.entryGap : 0, keepNext: !!(second || points.length) });
            if (second) paragraph([run(second, { font: st.second })], { keepNext: points.length > 0 });
            bullets(points);
          });
        });
      }
    },
    projects() {
      section('Projects', () => {
        data.projects.filter(hasText).forEach((project, i) => {
          const link = clean(project.link);
          const more = lines(project.description).length > 0;
          titleLine([bold(clean(project.name) || 'Project')], [], { gap: i ? st.entryGap : 0, keepNext: !!(link || more) });
          if (link) paragraph([run(shortUrl(link), { font: st.second, link: webUrl(link) })], { keepNext: more });
          textLines(project.description);
        });
      });
    },
    education() {
      section('Education', () => {
        data.education.filter(hasText).forEach((ed, i) => {
          const degree = clean(ed.degree);
          const place = clean(ed.institution);
          const second = degree ? place : '';
          const more = lines(ed.details).length > 0;
          titleLine([bold(degree || place || 'Education')], dated(clean(ed.dates)), { gap: i ? st.entryGap : 0, keepNext: !!(second || more) });
          if (second) paragraph([run(second, { font: st.second })], { keepNext: more });
          textLines(ed.details);
        });
      });
    },
    certificates() {
      section('Certifications', () => {
        data.certificates.filter(hasText).forEach((c, i) => {
          const issuer = clean(c.issuer);
          const link = webUrl(c.link);
          const address = link ? 'LINK' : shortUrl(c.link); // not a working address, so show what was typed
          titleLine([run(clean(c.name) || 'Certificate')], [
            run(issuer),
            run(issuer && address ? '\u00a0|\u00a0' : ''),
            run(address, { link }),
          ], { gap: i ? 1.5 : 0, keepNext: false });
        });
      });
    },
    languages() {
      section('Languages', () => inline(lines(data.languages)));
      section('Technical Skills', () => inline(lines(data.skills)));
    },
    additional() {
      section('Additional Information', () => textLines(data.additional));
    },
    details() {
      section('Personal Information', () => {
        const d = data.details;
        const pairs = [
          ['Full name', d.name], ['Date of birth', formatDate(d.dob)], ['Age', d.age], ['Sex', d.sex],
          ['Nationality', d.nationality], ['Marital status', d.marital],
          ...d.other.map((o) => [o.label, o.value]),
        ].map((pair) => pair.map(clean)).filter((pair) => pair[1])
          .map(([label, value]) => [label ? label.replace(/:$/, '') + ':' : '', value]);
        const labelMax = W * 0.35;
        const labelW = Math.min(labelMax, Math.max(0, ...pairs.map(([label]) => textWidth(label, st.bold, st.size))));
        for (const [label, value] of pairs) {
          const start = rows.length;
          const labelLines = label ? wrap([bold(label)], labelMax) : [];
          paragraph([run(value)], { x: label ? labelW + 12 : 0 });
          labelLines.forEach((line, i) => {
            const at = start + i;
            if (!rows[at]) rows.push({ gap: 0, h: st.size * st.lead, prims: [], keep: false });
            rows[at].prims.unshift(...drawLine(line, L, 0, rows[at].h));
          });
        }
      });
    },
    declaration() {
      if (data.declare) section('Declaration', () => textLines(data.declaration));
    },
    references() {
      section('References', () => {
        data.references.filter(hasText).forEach((person, i) => {
          const job = joined([person.position, person.company], ', ');
          const phone = clean(person.phone);
          const email = clean(person.email);
          titleLine([bold(clean(person.name) || 'Reference')], [], { gap: i ? st.entryGap : 0, keepNext: !!(job || phone || email) });
          if (job) paragraph([run(job, { font: st.second })], { keepNext: !!(phone || email) });
          if (phone || email) {
            paragraph([
              run(unbroken(phone)),
              run(phone && email ? '\u00a0\u00a0|\u00a0 ' : '', { color: SOFT }),
              run(email, { link: isEmail(email) ? 'mailto:' + email : '' }),
            ]);
          }
        });
      });
    },
  };
  for (const key of sectionOrder(data.settings.order)) draw[key]();

  /* flow the rows onto pages */
  const pages = [[]];
  const bottom = PAGE.h - st.marginBottom;
  let y = st.marginTop;
  const atTop = () => pages[pages.length - 1].length === 0;
  const newPage = () => { pages.push([]); y = st.marginTop; };

  for (let i = 0; i < rows.length;) {
    let end = i;
    while (rows[end].keep && end < rows.length - 1) end++;
    const group = rows.slice(i, end + 1);
    const height = group.reduce((sum, r, k) => sum + r.h + (k ? r.gap : 0), 0);
    if (!atTop() && y + group[0].gap + height > bottom) newPage();
    for (const row of group) {
      if (!atTop() && y + row.gap + row.h > bottom + 0.01) newPage();
      let prims = row.prims;
      if (!atTop()) y += row.gap;
      else if (row.divider) { prims = prims.slice(1); y -= row.divider; } // no line at the top of a page
      for (const prim of prims) pages[pages.length - 1].push(shift(prim, y));
      y += row.h;
    }
    i = end + 1;
  }

  const texts = pages.flat().filter((prim) => prim.t === 'text');
  return {
    pages,
    isEmpty: !name && !contacts.length && sections === 0 && !photo && !clean(p.suffix) && !clean(p.title),
    // Sinhala, Tamil and similar scripts are not in the standard PDF fonts.
    needsPrint: texts.some((prim) => !encode(prim.text)),
  };
}

function shift(prim, dy) {
  const copy = Object.assign({}, prim);
  if (prim.t === 'line') { copy.y1 += dy; copy.y2 += dy; } else copy.y += dy;
  return copy;
}
