'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { findProblems } from '@/lib/cv/checks';
import { EXAMPLE, blankCv, fromDraft, isBlank, parseDraft, readSaved, setIn, writeSaved } from '@/lib/cv/data';
import { download, fileName } from '@/lib/cv/files';
import { clean } from '@/lib/cv/fonts';
import { layoutCv } from '@/lib/cv/layout';
import { makePdf } from '@/lib/cv/pdf';
import Checks from './Checks';
import { CvContext } from './CvContext';
import Editor from './Editor';
import Preview from './Preview';
import Toast from './Toast';
import './cv-maker.css';

// Printing shows only the CV pages. These rules hide the rest of the page, so they are
// part of this component and go away with it. A stylesheet would stay loaded, and then
// the site's other pages would print blank.
const PRINT_CSS = `
#print-root { display: none; }
@media print {
  @page { size: A4; margin: 0; }
  html, body { display: block; height: auto; min-height: 0; background: #fff; }
  body > *:not(#print-root) { display: none !important; }
  #print-root { display: block; }
  #print-root .sheet { display: block; width: 210mm; height: 296.8mm; font-kerning: none; break-after: page; }
  #print-root .sheet:last-child { break-after: auto; }
  #print-root .sheet text { white-space: pre; }
}`;

export default function CvBuilder() {
  const [cv, setCv] = useState(() => blankCv());
  const [loaded, setLoaded] = useState(false); // true once any saved CV has been read
  const [saveNote, setSaveNote] = useState('');
  const [view, setView] = useState('edit'); // which half small screens show
  const [toast, setToast] = useState(null); // { message, undo }
  const draftInput = useRef(null);

  const layout = useMemo(() => layoutCv(cv), [cv]);
  const problems = useMemo(
    () => (layout.isEmpty ? [] : findProblems(cv, layout.pages.length)),
    [cv, layout],
  );
  const name = clean(cv.personal.name);

  const update = useCallback((path, value) => setCv((current) => setIn(current, path, value)), []);
  const say = useCallback((message, undo = null) => setToast({ message, undo }), []);

  /** Replace the person's work, and offer to undo it. */
  const replaceCv = useCallback((next, message) => {
    const undo = isBlank(cv) ? null : () => { setCv(cv); say('Restored.'); };
    setCv(next);
    say(message, undo);
  }, [cv, say]);

  /* ---------- saving in this browser ---------- */

  // The page is built ahead of time, so saved work can only be read once it opens.
  useEffect(() => {
    const saved = readSaved();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved) setCv(saved);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return undefined;
    const save = () => setSaveNote(writeSaved(cv));
    const timer = setTimeout(save, 400);
    window.addEventListener('pagehide', save);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pagehide', save);
    };
  }, [cv, loaded]);

  /* ---------- moving around ---------- */

  function showView(next) {
    if (next === view) return;
    flushSync(() => setView(next));
    document.getElementById('cv-workspace').scrollIntoView();
  }

  function goToField(path) {
    showView('edit');
    const field = document.querySelector(`[data-field="${path}"]`);
    if (!field) return;
    field.closest('details').open = true;
    field.focus({ preventScroll: true });
    field.scrollIntoView({ block: 'center' });
  }

  function goToChecks() {
    showView('edit');
    const checks = document.getElementById('checks');
    checks.scrollIntoView({ block: 'center' });
    checks.focus({ preventScroll: true });
  }

  /* ---------- drafts ---------- */

  function saveDraft() {
    const file = fileName(name, 'CV-draft.json');
    download(file, JSON.stringify(cv, null, 2), 'application/json');
    say(`Draft saved as ${file}. Use Load draft to open it again.`);
  }

  async function loadDraft(event) {
    const input = event.target;
    const file = input.files[0];
    if (!file) return;
    const draft = parseDraft(await file.text());
    input.value = '';
    if (draft) replaceCv(draft, 'Draft loaded.');
    else say('That file isn’t a CV draft from this page. Choose a file that ends in CV-draft.json.');
  }

  function clearAll() {
    if (isBlank(cv)) say('The form is already empty.');
    else replaceCv(blankCv(cv.settings), 'Form cleared.');
  }

  function loadExample() {
    replaceCv(fromDraft({ ...EXAMPLE, settings: cv.settings }), 'This is an example. Use Clear all to start your own.');
  }

  /* ---------- download and print ---------- */

  function downloadPdf() {
    if (!name) {
      goToField('personal.name');
      say('Add your full name first.');
    } else if (layout.needsPrint) {
      window.print();
    } else {
      const file = fileName(name, 'CV.pdf');
      download(file, makePdf(layout.pages, { title: `${name} CV`, author: name }), 'application/pdf');
      say(`Downloaded ${file}.`);
    }
  }

  // Printing the page, from here or with Ctrl+P, prints only the CV.
  useEffect(() => {
    const printRoot = document.createElement('div');
    printRoot.id = 'print-root';
    document.body.append(printRoot);
    let pageTitle = '';
    const before = () => {
      pageTitle = document.title;
      const sheets = [...document.querySelectorAll('.pages .sheet')];
      printRoot.replaceChildren(...sheets.map((sheet) => sheet.cloneNode(true)));
      document.title = fileName(name, 'CV'); // browsers suggest this as the file name
    };
    const after = () => {
      printRoot.replaceChildren();
      document.title = pageTitle;
    };
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
      printRoot.remove();
    };
  }, [name]);

  const context = useMemo(() => ({ cv, update, replaceCv, say }), [cv, update, replaceCv, say]);

  return (
    <CvContext value={context}>
      <style>{PRINT_CSS}</style>
      <div className="app" data-view={view}>
        <div className="topbar">
          <div className="topbar-inner">
            <p className="save-note" role="status">{saveNote}</p>
            <div className="file-buttons">
              <button type="button" className="btn btn-quiet" onClick={saveDraft}>Save draft</button>
              <button type="button" className="btn btn-quiet" onClick={() => draftInput.current.click()}>Load draft</button>
              <button type="button" className="btn btn-quiet" onClick={clearAll}>Clear all</button>
              <button type="button" className="btn btn-primary" onClick={downloadPdf}>Download PDF</button>
            </div>
            <input type="file" ref={draftInput} id="draft-file" accept=".json,application/json" onChange={loadDraft} hidden />
          </div>
        </div>

        <div className="workspace" id="cv-workspace">
          <Editor>
            <Checks layout={layout} problems={problems} onSelect={goToField} />
          </Editor>
          <Preview
            layout={layout}
            problemCount={problems.length}
            onExample={loadExample}
            onShowChecks={goToChecks}
          />
        </div>

        <div className="foot">
          <p>Your CV is made inside this browser. Nothing you type is sent to a server. On a shared computer, use Clear all when you finish.</p>
        </div>

        <nav className="mobile-bar" aria-label="Switch view">
          <button type="button" aria-pressed={view === 'edit'} onClick={() => showView('edit')}>Edit</button>
          <button type="button" aria-pressed={view === 'preview'} onClick={() => showView('preview')}>Preview</button>
          <button type="button" className="btn-primary" onClick={downloadPdf}>Download PDF</button>
        </nav>

        <Toast toast={toast} onClose={() => setToast(null)} />
      </div>
    </CvContext>
  );
}
