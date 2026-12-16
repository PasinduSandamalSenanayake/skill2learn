import { COMMON, IRR, SOLO } from "./data";

export const norm = (s) => s.normalize("NFC").replace(/[’‘ʼ]/g, "'").toLowerCase();

const own = (object, key) => (Object.hasOwn(object, key) ? object[key] : undefined);
export const isEnglish = (language) => /^\s*english/i.test(language);

// 1. read: subtitle files come in several encodings
export function decode(buf) {
  const b = new Uint8Array(buf);
  if (b[0] === 255 && b[1] === 254) return new TextDecoder("utf-16le").decode(b);
  if (b[0] === 254 && b[1] === 255) return new TextDecoder("utf-16be").decode(b);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(b);
  } catch {
    return new TextDecoder("windows-1252").decode(b);
  }
}
// 2. split into timed lines, without numbers, timings and formatting
const TIME = /^\s*((?:\d+:)?\d{1,2}:\d{2})[,.]\d{1,3}\s*-->/;
export function parse(text) {
  const L = text
      .replace(/^\uFEFF/, "")
      .replace(/\r\n?/g, "\n")
      .split("\n"),
    cues = [];
  let cur = null;
  if (!L.some((l) => TIME.test(l))) return L.filter((l) => l.trim()).map((l) => ({ t: "", x: [l] }));
  for (let i = 0; i < L.length; i++) {
    const m = L[i].match(TIME);
    if (m) {
      cur = { t: m[1], x: [] };
      cues.push(cur);
    } else if (!L[i].trim()) {
      let j = i + 1;
      while (j < L.length && !L[j].trim()) j++;
      if (j >= L.length || TIME.test(L[j]) || TIME.test(L[j + 1] || "")) cur = null;
    } else if (cur && !(/^\s*\d+\s*$/.test(L[i]) && TIME.test(L[i + 1] || ""))) cur.x.push(L[i]);
  }
  return cues;
}
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " ", apos: "'" };
export function clean(x, sdh) {
  x = x.map((l) =>
    l
      .replace(/\{\\[^}]*\}/g, "")
      .replace(/<\/?[a-z\d][^>]*>/gi, "")
      .replace(/\\N/g, " ")
      .replace(/&(amp|lt|gt|quot|nbsp|apos|#39);/g, (m, e) => ENT[e] || "'"),
  );
  if (sdh)
    x = x.map((l) =>
      l
        .replace(/\[[^\]]*\]|\([^)]*\)/g, " ")
        .replace(/^(\s*[-–]?\s*)\p{Lu}[\p{Lu}\d .'#-]{1,24}:(?=\s|$)/u, "$1"),
    );
  let s = x.join(" ");
  if (sdh) s = s.replace(/\[[^\]]*\]|\([^)]*\)|（[^）]*）/g, " ");
  return s.replace(/[’‘ʼ]/g, "'").replace(/\s+/g, " ").trim().normalize("NFC");
}
// 3. cut lines into words
const RE = /\p{L}[\p{L}\p{M}\u200c\u200d]*(?:['-]\p{L}[\p{L}\p{M}\u200c\u200d]*)*/gu,
  NOSPACE = /[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Thai}\p{sc=Lao}\p{sc=Khmer}\p{sc=Myanmar}]/u;
const seg = globalThis.Intl?.Segmenter ? new Intl.Segmenter(undefined, { granularity: "word" }) : null;
export function cut(s) {
  if (seg && NOSPACE.test(s))
    return [...seg.segment(s)]
      .filter((p) => p.isWordLike && /\p{L}/u.test(p.segment))
      .map((p) => [p.segment, p.index]);
  return [...s.matchAll(RE)].map((m) => [m[0], m.index]);
}

// 4. count every word and remember where it is spoken
// Each place in `at` is [file number, line number, position in the line, length].
export function countWords(files, skipNotes) {
  const map = new Map();
  let order = 0;
  const parsed = files.map((file, fi) => {
    const lines = parse(file.text).map((cue) => ({ t: cue.t, s: clean(cue.x, skipNotes) }));
    let total = 0;
    lines.forEach((line, li) => {
      for (const [raw, i] of cut(line.s)) {
        const k = raw.toLowerCase();
        let e = map.get(k);
        if (!e) map.set(k, (e = { k, raw, by: {}, at: [], low: 0, mid: 0, o: order++ }));
        total++;
        e.by[fi] = (e.by[fi] || 0) + 1;
        e.at.push([fi, li, i, raw.length]);
        if (raw === k) e.low++;
        else if (raw !== raw.toUpperCase() && !/(^|[.!?…:♪–—"“-])["“' -]*$/.test(line.s.slice(0, i))) e.mid++;
      }
    });
    return { name: file.name, lines, total };
  });
  const words = [...map.values()].map(({ raw, low, mid, ...e }) => {
    const isI = /^i('|$)/.test(e.k);
    const name = !low && mid > 0 && !isI; // only ever seen with a capital, mid-sentence
    const word = { ...e, name, w: low || !(name || isI) ? e.k : raw };
    return { ...word, forms: [word] };
  });
  return { files: parsed, words };
}

// 5. join walk, walks and walked into one entry
// English only: join a form when its base word is in the same subtitles.
function base(k, map) {
  if (Object.hasOwn(IRR, k)) return IRR[k];
  if (SOLO.has(k)) return k;
  const c = [];
  let m;
  if ((m = k.match(/^(.+)'s$/))) c.push(m[1]);
  else if (/[^s]s$/.test(k) && k.length > 3) {
    c.push(k.slice(0, -1));
    if (/ies$/.test(k)) c.push(k.slice(0, -3) + "y");
    if (/(s|x|z|ch|sh|o)es$/.test(k)) c.push(k.slice(0, -2));
    if (/ves$/.test(k)) c.push(k.slice(0, -3) + "f");
  } else if ((m = k.match(/^(.{3,})(?:ed|ing)$/))) {
    c.push(m[1] + "e", m[1]);
    if (/([^aeiou])\1$/.test(m[1])) c.push(m[1].slice(0, -1));
    if (/ied$/.test(k)) c.push(k.slice(0, -3) + "y");
  }
  return c.find((x) => map.has(x)) || k;
}

export function groupWords(words, meanings, english) {
  const map = new Map(words.map((e) => [e.k, e]));
  const groups = new Map();
  for (const e of words) {
    const b = own(meanings, e.k)?.b || (english ? base(e.k, map) : e.k);
    if (groups.has(b)) groups.get(b).push(e);
    else groups.set(b, [e]);
  }
  return [...groups].map(([b, forms]) => {
    if (forms.length === 1) return { ...forms[0], b };
    const by = {};
    for (const e of forms) for (const i in e.by) by[i] = (by[i] || 0) + e.by[i];
    return {
      k: b,
      b,
      w: forms.find((e) => e.k === b)?.w ?? b,
      forms,
      by,
      at: forms.flatMap((e) => e.at).sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2]),
      o: Math.min(...forms.map((e) => e.o)),
      name: forms.every((e) => e.name),
    };
  });
}

// 6. filter and sort. `scope` is a file number, or -1 for all files.
const inSet = (set, e) => set.has(e.k) || (!!e.b && set.has(e.b)) || e.forms.every((f) => set.has(f.k));
export const isKnown = (known, e) => inSet(known, e);
export const timesUsed = (e, scope) => (scope < 0 ? e.at.length : e.by[scope] || 0);
export const places = (e, scope) => (scope < 0 ? e.at : e.at.filter((p) => p[0] === scope));
export const meaningOf = (meanings, e) =>
  own(meanings, e.k) || e.forms.map((f) => own(meanings, f.k)).find(Boolean);

export function filterWords(
  words,
  { scope, search, show, min, hideCommon, hideNames, sort, known, meanings },
) {
  const q = norm(search.trim());
  const shown = words.filter((e) => {
    const n = timesUsed(e, scope);
    if (!n || (show === "known") !== isKnown(known, e)) return false;
    if (show === "once" && n !== 1) return false;
    if (show === "rep" && n < 2) return false;
    if (show === "solo" && Object.keys(e.by).length !== 1) return false;
    if ([...e.k].length < min) return false;
    if (hideNames && e.name) return false;
    if (hideCommon && show !== "known" && inSet(COMMON, e)) return false;
    return (
      !q ||
      e.k.includes(q) ||
      e.forms.some((f) => f.k.includes(q)) ||
      norm(meaningOf(meanings, e)?.m || "").includes(q)
    );
  });
  const az = (a, b) => a.k.localeCompare(b.k);
  const uses = (e) => timesUsed(e, scope);
  const order = {
    n: (a, b) => uses(b) - uses(a) || az(a, b),
    rare: (a, b) => uses(a) - uses(b) || az(a, b),
    az,
    first: (a, b) => a.o - b.o,
    len: (a, b) => b.k.length - a.k.length || az(a, b),
  };
  return shown.sort(order[sort] || order.n);
}

// 7. the Excel file
export function toCsv(words, files, scope, meanings) {
  const cell = (v) =>
    '"' +
    String(v)
      .replace(/^[\s=+@-]+/, "")
      .replace(/"/g, '""') +
    '"';
  const head = ["Word", "Times used", "First time", "First line", "File", "Other forms", "Meaning", "Type"];
  const rows = words.map((e) => {
    const at = places(e, scope);
    const [f, l] = at[0];
    const line = files[f].lines[l];
    const x = meaningOf(meanings, e);
    const others = e.forms.filter((o) => o.w !== e.w).map((o) => o.w);
    return [e.w, at.length, line.t, line.s, files[f].name, others.join(" "), x?.m || "", x?.p || ""];
  });
  return "\uFEFF" + [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
}
