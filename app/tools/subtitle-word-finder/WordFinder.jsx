"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LANGUAGES, SAMPLE } from "@/lib/subtitles/data";
import { makeRequest, readReply } from "@/lib/subtitles/meanings";
import {
  countWords,
  cut,
  decode,
  filterWords,
  groupWords,
  isEnglish,
  isKnown,
  meaningOf,
  norm,
  places,
  timesUsed,
  toCsv,
} from "@/lib/subtitles/subtitles";
import { useStored } from "./useStored";
import FilePicker from "./FilePicker";
import WordRow from "./WordRow";
import "./word-finder.css";

const PAGE = 200;
const DEFAULTS = {
  language: "English",
  explainIn: "English",
  show: "all",
  sort: "n",
  min: "1",
  group: true,
  hideCommon: false,
  hideNames: false,
  skipNotes: true,
};
const CHECKS = [
  ["group", "Group word forms"],
  ["hideCommon", "Hide common English words"],
  ["hideNames", "Hide likely names"],
  ["skipNotes", "Ignore sound notes and speaker labels"],
];
const NONE = {};
const plural = (n, one, many) => `${n.toLocaleString("en")} ${n === 1 ? one : many}`;

function saveFile(name, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text]));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 9000);
}

export default function WordFinder() {
  const [files, setFiles] = useState([{ name: "Sample scene.srt", text: SAMPLE, sample: true }]);
  const [note, setNote] = useState("");
  const [scope, setScope] = useState(-1);
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const [open, setOpen] = useState(() => new Set());
  const [undo, setUndo] = useState(null);
  const [draft, setDraft] = useState(null); // known words while they are being edited
  const [reply, setReply] = useState("");
  const [said, setSaid] = useState("");
  const [copied, setCopied] = useState("");
  const replyBox = useRef(null);
  const list = useRef(null);
  const focusRow = useRef(-1);

  // Remembered in this browser
  const [savedPrefs, savePrefs] = useStored("subtitle-words:prefs", DEFAULTS);
  const [knownList, saveKnown] = useStored("subtitle-words:known", []);
  const [allMeanings, saveMeanings] = useStored("subtitle-words:meanings", {});

  const prefs = { ...DEFAULTS, ...savedPrefs };
  const { language, explainIn, skipNotes, group } = prefs;
  const english = isEnglish(language);
  const meaningKey = `${norm(language.trim())}>${norm(explainIn.trim())}`;
  const meanings = allMeanings[meaningKey] || NONE;
  const known = useMemo(() => new Set(knownList), [knownList]);

  const counted = useMemo(() => countWords(files, skipNotes), [files, skipNotes]);
  const words = useMemo(
    () => (group ? groupWords(counted.words, meanings, english) : counted.words),
    [counted, meanings, english, group],
  );
  const min = Number(prefs.min) || 1;
  const hideCommon = english && prefs.hideCommon;
  const { show, sort, hideNames } = prefs;
  const shown = useMemo(
    () => filterWords(words, { scope, search, show, sort, min, hideCommon, hideNames, known, meanings }),
    [words, scope, search, show, sort, min, hideCommon, hideNames, known, meanings],
  );

  const inScope = words.filter((e) => timesUsed(e, scope));
  const total = scope < 0 ? counted.files.reduce((sum, f) => sum + f.total, 0) : counted.files[scope].total;
  const visible = shown.slice(0, limit);
  const most = Math.max(1, ...visible.map((e) => timesUsed(e, scope)));
  const unexplained = shown.filter((e) => !meaningOf(meanings, e)).slice(0, 50);

  // After a word leaves the list, keep the keyboard on the word that took its place.
  useEffect(() => {
    if (focusRow.current < 0) return;
    const buttons = list.current.querySelectorAll(".k");
    buttons[Math.min(focusRow.current, buttons.length - 1)]?.focus({ preventScroll: true });
    focusRow.current = -1;
  });

  function setPref(name, value) {
    savePrefs({ ...prefs, [name]: value });
    setLimit(PAGE);
  }

  function changeFiles(next) {
    setFiles(next);
    setScope(-1);
    setOpen(new Set());
    setLimit(PAGE);
  }

  async function addFiles(picked) {
    const good = picked.filter((f) => /\.(srt|vtt|txt)$/i.test(f.name));
    const bad = picked.length - good.length;
    const messages = [];
    const added = [];
    for (const f of good) {
      try {
        added.push({ name: f.name, text: decode(await f.arrayBuffer()) });
      } catch {
        messages.push(`Could not read ${f.name}.`);
      }
    }
    if (bad)
      messages.push(`Skipped ${plural(bad, "file that is", "files that are")} not .srt, .vtt or .txt.`);
    if (added.length)
      changeFiles([...files.filter((f) => !f.sample && !added.some((a) => a.name === f.name)), ...added]);
    setNote(messages.join(" "));
  }

  function updateKnown(next) {
    setUndo(knownList);
    setDraft(null);
    saveKnown([...next].sort());
  }

  function toggleKnown(e, index) {
    const next = new Set(known);
    const remove = isKnown(known, e);
    for (const k of [e.k, e.b || e.k, ...e.forms.map((f) => f.k)]) {
      if (remove) next.delete(k);
      else next.add(k);
    }
    focusRow.current = index;
    updateKnown(next);
  }

  function toggleOpen(k) {
    const next = new Set(open);
    if (!next.delete(k)) next.add(k);
    setOpen(next);
  }

  async function copyRequest() {
    const rows = unexplained.map((e) => {
      const [f, l, p, n] = places(e, scope)[0];
      const s = counted.files[f].lines[l].s;
      return { word: s.slice(p, p + n).toLowerCase(), line: s.slice(Math.max(0, p - 120), p + 160) };
    });
    const text = makeRequest(rows, language.trim() || "English", explainIn.trim() || "English");
    try {
      await navigator.clipboard.writeText(text);
      setSaid(`Copied a request for ${plural(rows.length, "word", "words")}. Paste it into an AI chat.`);
    } catch {
      setReply(text);
      setSaid(
        "Copying was blocked. The request is in the box: press Ctrl+C, then replace it with the reply.",
      );
      setTimeout(() => replyBox.current?.select());
    }
  }

  function addMeanings() {
    const found = readReply(reply);
    const n = Object.keys(found).length;
    if (n) {
      saveMeanings({ ...allMeanings, [meaningKey]: { ...meanings, ...found } });
      setReply("");
    }
    setSaid(
      n
        ? `Added ${plural(n, "meaning", "meanings")}.`
        : "No meanings found in that text. Paste the whole reply, including the lines with { and }.",
    );
  }

  async function copyWords() {
    try {
      await navigator.clipboard.writeText(shown.map((e) => e.w).join("\n"));
      setCopied("Copied");
    } catch {
      setCopied("Copy was blocked");
    }
    setTimeout(() => setCopied(""), 1800);
  }

  return (
    <div className="word-finder">
      <FilePicker
        files={files}
        note={note}
        onAdd={addFiles}
        onRemove={(i) => changeFiles(files.filter((_, j) => j !== i))}
      />

      <div className="band cards">
        <dl id="nums" className="card">
          <div>
            <dt>Different words</dt>
            <dd>{inScope.length.toLocaleString("en")}</dd>
          </div>
          <div>
            <dt>Used only once</dt>
            <dd>{inScope.filter((e) => timesUsed(e, scope) === 1).length.toLocaleString("en")}</dd>
          </div>
          <div>
            <dt>Words spoken in total</dt>
            <dd>{total.toLocaleString("en")}</dd>
          </div>
        </dl>

        <div id="learn" className="card">
          <label>
            I am learning
            <input
              list="langs"
              autoComplete="off"
              value={language}
              onChange={(e) => setPref("language", e.target.value)}
            />
          </label>
          <label>
            Explain words in
            <input
              list="langs"
              autoComplete="off"
              value={explainIn}
              onChange={(e) => setPref("explainIn", e.target.value)}
            />
          </label>
          <datalist id="langs">
            {LANGUAGES.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          <button id="ask" disabled={!unexplained.length} onClick={copyRequest}>
            Copy a request for 50 words
          </button>
          <p>
            To add meanings, copy a request, paste it into a chat with Claude or another AI assistant, then
            paste the whole reply below. Meanings can be wrong, so check important ones.
          </p>
          <textarea
            id="reply"
            ref={replyBox}
            aria-label="Paste the reply with the meanings here"
            placeholder="Paste the reply here"
            spellCheck={false}
            value={reply}
            onChange={(e) => setReply(e.target.value)}
          />
          <button onClick={addMeanings}>Add meanings</button>
          <p id="said" role="status">
            {said}
          </p>
        </div>

        <div className="card">
          <div id="tools">
            <label>
              Search
              <input
                type="search"
                autoComplete="off"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setLimit(PAGE);
                }}
              />
            </label>
            <label>
              Show
              <select value={show} onChange={(e) => setPref("show", e.target.value)}>
                <option value="all">Every different word</option>
                <option value="once">Words used only once</option>
                <option value="rep">Words used 2 or more times</option>
                <option value="solo">Words found in only one file</option>
                <option value="known">My known words</option>
              </select>
            </label>
            <label>
              File
              <select
                value={scope}
                onChange={(e) => {
                  setScope(Number(e.target.value));
                  setLimit(PAGE);
                }}
              >
                <option value={-1}>All files</option>
                {files.map((f, i) => (
                  <option key={f.name} value={i}>
                    {f.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Sort by
              <select value={sort} onChange={(e) => setPref("sort", e.target.value)}>
                <option value="n">Most used</option>
                <option value="rare">Least used</option>
                <option value="az">A to Z</option>
                <option value="first">Order spoken</option>
                <option value="len">Longest</option>
              </select>
            </label>
            <label>
              Shortest word, in letters
              <input
                type="number"
                min="1"
                max="20"
                value={prefs.min}
                onChange={(e) => setPref("min", e.target.value)}
              />
            </label>
          </div>

          <div id="checks">
            {CHECKS.filter(([name]) => english || name !== "hideCommon").map(([name, text]) => (
              <label key={name}>
                <input
                  type="checkbox"
                  checked={prefs[name]}
                  onChange={(e) => setPref(name, e.target.checked)}
                />
                {text}
              </label>
            ))}
          </div>

          <details>
            <summary>My known words ({known.size.toLocaleString("en")})</summary>
            <p>
              These are hidden from the list. Paste or edit them here, separated by spaces or new lines. They
              are remembered in this browser only, so keep a copy if the list matters.
            </p>
            <textarea
              aria-label="My known words"
              spellCheck={false}
              value={draft ?? knownList.join("\n")}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button
              onClick={() => updateKnown(new Set(cut(norm(draft ?? knownList.join("\n"))).map((x) => x[0])))}
            >
              Update known words
            </button>
          </details>
        </div>

        <div className="card">
          <div id="bar">
            <p role="status">{plural(shown.length, "word", "words")} in this list</p>
            {undo && (
              <button
                onClick={() => {
                  saveKnown(undo);
                  setDraft(null);
                  setUndo(null);
                }}
              >
                Undo
              </button>
            )}
            <button disabled={!shown.length} onClick={copyWords}>
              {copied || "Copy words"}
            </button>
            <button
              disabled={!shown.length}
              onClick={() => saveFile("subtitle-words.csv", toCsv(shown, counted.files, scope, meanings))}
            >
              Save for Excel (.csv)
            </button>
            <button
              disabled={!shown.length}
              onClick={() => saveFile("subtitle-words.txt", shown.map((e) => e.w).join("\r\n"))}
            >
              Save as text
            </button>
          </div>

          <ul id="list" ref={list}>
            {visible.map((e, i) => (
              <WordRow
                key={e.k}
                word={e}
                places={places(e, scope)}
                most={most}
                files={counted.files}
                meaning={meaningOf(meanings, e)}
                known={isKnown(known, e)}
                open={open.has(e.k)}
                language={language}
                explainIn={explainIn}
                onOpen={() => toggleOpen(e.k)}
                onKnown={() => toggleKnown(e, i)}
              />
            ))}
          </ul>
          {!shown.length && <p id="empty">No words match. Clear the search or change the filters above.</p>}
          {shown.length > limit && (
            <button id="more" onClick={() => setLimit(limit + PAGE)}>
              Show more words
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
