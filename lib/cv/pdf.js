/*
 * Writes the pages from layoutCv() as a PDF file.
 * Text is stored as real text in reading order, so it can be selected,
 * searched and read by applicant tracking systems.
 */
import { encode, fonts } from './fonts.js';
import { PAGE } from './layout.js';

const num = (n) => String(Math.round(n * 100) / 100);

function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255].map((v) => String(Math.round((v / 255) * 1000) / 1000)).join(' ');
}

/** A PDF string for one of the standard fonts. */
function fontString(text) {
  const codes = encode(text) || Array.from(text, () => 63);
  return '(' + codes.map((c) => {
    if (c === 40 || c === 41 || c === 92) return '\\' + String.fromCharCode(c);
    return c < 127 ? String.fromCharCode(c) : '\\' + c.toString(8).padStart(3, '0');
  }).join('') + ')';
}

/** A PDF string for document details, which may use any script. */
function infoString(text) {
  let hex = 'FEFF';
  for (let i = 0; i < text.length; i++) hex += text.charCodeAt(i).toString(16).padStart(4, '0');
  return '<' + hex.toUpperCase() + '>';
}

/** A PDF string for a web or mail address, which must be plain ASCII. */
function uriString(uri) {
  const ascii = uri.replace(/[^\x21-\x7e]/g, (c) => { try { return encodeURIComponent(c); } catch { return ''; } });
  return '(' + ascii.replace(/[\\()]/g, '\\$&') + ')';
}

/** Build the file. info = { title, author }. Returns a Uint8Array. */
export function makePdf(pages, info) {
  const { w: PW, h: PH } = PAGE;
  const encoder = new TextEncoder();
  const objects = []; // object number n is objects[n - 1]
  const add = (body) => objects.push(body);
  const stream = (dict, bytes) => ({ dict: `<< ${dict} /Length ${bytes.length} >>`, bytes });

  const catalog = add(null); // filled in once the pages are known
  const tree = add(null);

  const fontRefs = {};
  Object.keys(fonts).forEach((key, i) => {
    const id = add(`<< /Type /Font /Subtype /Type1 /BaseFont /${fonts[key].pdf} /Encoding /WinAnsiEncoding >>`);
    fontRefs[key] = { name: 'F' + (i + 1), id };
  });
  const fontDict = Object.values(fontRefs).map((f) => `/${f.name} ${f.id} 0 R`).join(' ');

  const images = new Map();
  function imageFor(prim) {
    if (!images.has(prim.src)) {
      const { w, h, channels, bytes } = prim.info;
      const space = channels === 1 ? '/DeviceGray' : '/DeviceRGB';
      const id = add(stream(`/Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace ${space} /BitsPerComponent 8 /Filter /DCTDecode`, bytes));
      images.set(prim.src, { name: 'Im' + (images.size + 1), id });
    }
    return images.get(prim.src);
  }

  const pageIds = pages.map((prims) => {
    const out = [];
    const links = [];
    const used = new Set();
    for (const p of prims) {
      if (p.t === 'text') {
        out.push(`BT /${fontRefs[p.font].name} ${num(p.size)} Tf ${num(p.track)} Tc ${rgb(p.color)} rg ${num(p.x)} ${num(PH - p.y)} Td ${fontString(p.text)} Tj ET`);
        if (p.link) {
          const rect = [p.x, PH - p.y - p.size * 0.25, p.x + p.w, PH - p.y + p.size * 0.8].map(num).join(' ');
          links.push(`<< /Type /Annot /Subtype /Link /Rect [${rect}] /Border [0 0 0] /A << /S /URI /URI ${uriString(p.link)} >> >>`);
        }
      } else if (p.t === 'line') {
        out.push(`${rgb(p.color)} RG ${num(p.w)} w ${num(p.x1)} ${num(PH - p.y1)} m ${num(p.x2)} ${num(PH - p.y2)} l S`);
      } else if (p.t === 'image') {
        const image = imageFor(p);
        used.add(image);
        out.push(`q ${num(p.w)} 0 0 ${num(p.h)} ${num(p.x)} ${num(PH - p.y - p.h)} cm /${image.name} Do Q`);
      }
    }
    const content = add(stream('', encoder.encode(out.join('\n'))));
    const annots = links.map((link) => `${add(link)} 0 R`).join(' ');
    const xobjects = [...used].map((im) => `/${im.name} ${im.id} 0 R`).join(' ');
    return add(`<< /Type /Page /Parent ${tree} 0 R /MediaBox [0 0 ${PW} ${PH}] /Contents ${content} 0 R` +
      ` /Resources << /Font << ${fontDict} >>${xobjects ? ` /XObject << ${xobjects} >>` : ''} >>` +
      `${annots ? ` /Annots [${annots}]` : ''} >>`);
  });

  objects[tree - 1] = `<< /Type /Pages /Count ${pageIds.length} /Kids [${pageIds.map((id) => id + ' 0 R').join(' ')}] >>`;
  objects[catalog - 1] = `<< /Type /Catalog /Pages ${tree} 0 R /Lang (en) /ViewerPreferences << /DisplayDocTitle true >> >>`;
  const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
  const details = add(`<< /Title ${infoString(info.title)} /Author ${infoString(info.author)} /Creator (CV Builder) /CreationDate (D:${stamp}Z) >>`);

  /* write the file */
  const chunks = [];
  let length = 0;
  const write = (chunk) => {
    const bytes = typeof chunk === 'string' ? encoder.encode(chunk) : chunk;
    chunks.push(bytes);
    length += bytes.length;
  };
  write('%PDF-1.4\n%');
  write(new Uint8Array([0xe2, 0xe3, 0xcf, 0xd3, 0x0a])); // marks the file as binary
  const offsets = objects.map((body, i) => {
    const at = length;
    write(`${i + 1} 0 obj\n`);
    if (typeof body === 'string') write(body);
    else { write(body.dict + '\nstream\n'); write(body.bytes); write('\nendstream'); }
    write('\nendobj\n');
    return at;
  });
  const xref = length;
  write(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`);
  write(offsets.map((at) => String(at).padStart(10, '0') + ' 00000 n \n').join(''));
  write(`trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R /Info ${details} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);

  const file = new Uint8Array(length);
  let at = 0;
  for (const chunk of chunks) { file.set(chunk, at); at += chunk.length; }
  return file;
}
