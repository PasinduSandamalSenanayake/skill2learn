import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { partStates } from '@/lib/cv/checks';
import { SECTION_ORDER } from '@/lib/cv/layout';
import { useCv } from './CvContext';
import EntryList from './EntryList';
import { Checkbox, Field, Select } from './Fields';
import PhotoField from './PhotoField';
import { useDragOrder } from './useDragOrder';

const BULLET_TIP = 'Start a line with - to make it a bullet point.';

/** One numbered, collapsible part of the form. */
function Part({ number, title, state, optional, startOpen = false, children }) {
  return (
    <details className="part" open={startOpen}>
      <summary>
        <span className="part-no">{number}</span>
        <h2>{title}</h2>
        <span className={state ? 'part-state filled' : 'part-state'}>{state || (optional ? 'Optional' : '')}</span>
      </summary>
      {children}
    </details>
  );
}

export default function Editor({ children }) {
  const { cv, update, say } = useCv();
  const { order } = cv.settings;
  const states = partStates(cv);
  const form = useRef(null);
  const [arrows, setArrows] = useState(''); // the section showing its up and down buttons
  const [moved, setMoved] = useState(''); // read out by screen readers
  const startDrag = useDragOrder(form, move);

  // Personal details is always first: it makes the heading of the CV.
  const parts = {
    profile: {
      title: 'Profile',
      body: (
        <div className="cells">
          <Field wide rows={5} label="Who you are and what you bring, in 3 to 5 sentences" path="profile" placeholder="Finance manager with nine years in manufacturing and retail…" />
        </div>
      ),
    },
    highlights: {
      title: 'Key skills',
      body: (
        <div className="cells">
          <Field wide rows={5} label="One skill per line" path="highlights" placeholder={'Budgeting and forecasting\nMonth-end reporting\nTeam leadership'} />
        </div>
      ),
    },
    experience: {
      title: 'Work experience',
      body: (
        <>
          <div className="cells">
            <Select
              label="How to show it"
              path="expMode"
              options={[
                { value: 'structured', label: 'List each job' },
                { value: 'paragraph', label: 'Short paragraph, for first jobs' },
              ]}
            />
            {cv.expMode === 'paragraph' && (
              <Field wide rows={6} label="Internships, volunteering or anything relevant" path="expText" placeholder={BULLET_TIP} />
            )}
          </div>
          {cv.expMode === 'structured' && (
            <EntryList list="experience" title="Job" addLabel="Add another job">
              {(path) => (
                <>
                  <Field label="Job title" path={`${path}.role`} placeholder="Finance Manager" />
                  <Field label="Company or organisation" path={`${path}.company`} />
                  <Field wide label="Location" optional path={`${path}.location`} placeholder="Colombo" />
                  <Field label="From" path={`${path}.from`} placeholder="Jan 2022" />
                  <Field label="To" path={`${path}.to`} placeholder="Present" />
                  <Field wide rows={4} label="What you achieved, one point per line" path={`${path}.bullets`} placeholder="Cut month-end closing from nine days to four" />
                </>
              )}
            </EntryList>
          )}
        </>
      ),
    },
    projects: {
      title: 'Projects',
      optional: true,
      body: (
        <EntryList list="projects" title="Project" addLabel="Add another project">
          {(path) => (
            <>
              <Field label="Project name" path={`${path}.name`} placeholder="Stock tracking app" />
              <Field label="Link" optional path={`${path}.link`} type="url" placeholder="github.com/your-name/project" />
              <Field wide rows={4} label="Description" path={`${path}.description`} placeholder={`What it does and what you did. ${BULLET_TIP}`} />
            </>
          )}
        </EntryList>
      ),
    },
    education: {
      title: 'Education',
      body: (
        <EntryList list="education" title="Education" addLabel="Add more education">
          {(path) => (
            <>
              <Field wide label="Degree or qualification" path={`${path}.degree`} placeholder="BSc in Accounting" />
              <Field label="School or institution" path={`${path}.institution`} />
              <Field label="Year or dates" path={`${path}.dates`} placeholder="2012 – 2016" />
              <Field wide rows={2} label="Details" optional path={`${path}.details`} placeholder="Class, results or main subjects" />
            </>
          )}
        </EntryList>
      ),
    },
    certificates: {
      title: 'Certifications and training',
      optional: true,
      body: (
        <EntryList list="certificates" title="Certificate" addLabel="Add another certificate">
          {(path) => (
            <>
              <Field wide label="Course or certificate name" path={`${path}.name`} placeholder="What is Data Science?" />
              <Field label="Issued by" optional path={`${path}.issuer`} placeholder="IBM" />
              <Field label="Link" optional path={`${path}.link`} type="url" placeholder="coursera.org/verify/your-code" />
            </>
          )}
        </EntryList>
      ),
    },
    languages: {
      title: 'Languages and technical skills',
      body: (
        <div className="cells">
          <Field rows={4} label="Languages, one per line" path="languages" placeholder={'English (fluent)\nSinhala (native)\nTamil (basic)'} />
          <Field rows={4} label="Technical skills, one per line" path="skills" placeholder={'Microsoft Excel\nPower BI\nSQL'} />
        </div>
      ),
    },
    additional: {
      title: 'Additional information',
      optional: true,
      body: (
        <div className="cells">
          <Field wide rows={5} label="Awards, publications or memberships" path="additional" placeholder={BULLET_TIP} />
        </div>
      ),
    },
    details: {
      title: 'Personal information',
      optional: true,
      body: (
        <>
          <p className="hint part-hint">Everything here is optional. Include only what the employer has asked for.</p>
          <div className="cells">
            <Field label="Full legal name" path="details.name" />
            <Field label="Date of birth" path="details.dob" type="date" autoComplete="bday" />
            <Field label="Age" path="details.age" inputMode="numeric" />
            <Field label="Sex or gender" path="details.sex" autoComplete="sex" />
            <Field label="Nationality" path="details.nationality" />
            <Field label="Marital status" path="details.marital" />
            <Field label="Other detail 1" path="details.other.0.label" placeholder="Driving licence" />
            <Field label="Answer 1" path="details.other.0.value" placeholder="Light vehicles" />
            <Field label="Other detail 2" path="details.other.1.label" />
            <Field label="Answer 2" path="details.other.1.value" />
            <Field label="Other detail 3" path="details.other.2.label" />
            <Field label="Answer 3" path="details.other.2.value" />
          </div>
        </>
      ),
    },
    declaration: {
      title: 'Declaration',
      optional: true,
      body: (
        <div className="cells">
          <div className="cell wide"><Checkbox label="Add a declaration to my CV" path="declare" /></div>
          <Field wide rows={3} label="Declaration wording" path="declaration" />
        </div>
      ),
    },
    references: {
      title: 'References',
      optional: true,
      body: (
        <>
          <p className="hint part-hint">People who can speak about your work. Ask each person before you add their details.</p>
          <EntryList list="references" title="Reference" addLabel="Add another reference">
            {(path) => (
              <>
                <Field wide label="Name" path={`${path}.name`} placeholder="Kamal Silva" />
                <Field label="Job title" path={`${path}.position`} placeholder="Finance Director" />
                <Field label="Company or organisation" path={`${path}.company`} />
                <Field label="Phone" path={`${path}.phone`} type="tel" placeholder="+94 77 000 0000" />
                <Field label="Email" path={`${path}.email`} type="email" placeholder="name@example.com" />
              </>
            )}
          </EntryList>
        </>
      ),
    },
  };

  function move(from, to) {
    const next = [...order];
    next.splice(to, 0, ...next.splice(from, 1));
    flushSync(() => {
      update('settings.order', next);
      setMoved(`${parts[order[from]].title} is now number ${to + 2} of ${order.length + 1}.`);
    });
  }

  /** Move a section one place, keeping the button that was used in the same spot on screen. */
  function nudge(button, from, step) {
    const to = from + step;
    if (to < 0 || to >= order.length) return;
    const { top } = button.getBoundingClientRect();
    move(from, to);
    window.scrollBy(0, button.getBoundingClientRect().top - top);
    button.focus({ preventScroll: true });
  }

  function resetOrder() {
    update('settings.order', [...SECTION_ORDER]);
    say('The sections are back in their usual order.', () => {
      update('settings.order', order);
      say('Restored.');
    });
    form.current.querySelector('.part-grip').focus({ preventScroll: true });
  }

  return (
    <form className="editor" id="editor" ref={form} noValidate onPointerDown={startDrag} onSubmit={(event) => event.preventDefault()}>
      <div className="slot">
        <Part number={1} title="Personal details" state={states.personal} startOpen>
          <div className="cells">
            <Field wide rows={2} className="two-lines" label="Full name. Press Enter to put part of it on a second line" path="personal.name" autoComplete="name" placeholder="Nimali Perera" />
            <Field label="Qualifications after name" optional path="personal.suffix" autoComplete="honorific-suffix" placeholder="MBA, ACMA" />
            <Field label="Professional title" optional path="personal.title" autoComplete="organization-title" placeholder="Finance Manager" />
            <Field label="Phone" path="personal.phone" type="tel" autoComplete="tel" placeholder="+94 77 000 0000" />
            <Field label="Email" path="personal.email" type="email" autoComplete="email" placeholder="name@example.com" />
            <Field label="LinkedIn" optional path="personal.linkedin" type="url" placeholder="linkedin.com/in/your-name" />
            <Field label="Location" path="personal.location" placeholder="Colombo, Sri Lanka" />
            <Field label="Portfolio" optional path="personal.website" type="url" autoComplete="url" placeholder="yourname.com" />
            <PhotoField />
          </div>
        </Part>
      </div>

      <div className="order-bar">
        <p id="order-hint">Drag a section by its dots to move it here and on your CV.</p>
        {order.some((key, i) => key !== SECTION_ORDER[i]) && (
          <button type="button" className="link" onClick={resetOrder}>Reset order</button>
        )}
      </div>

      {order.map((key, i) => {
        const { title, optional, body } = parts[key];
        return (
          <div className="slot" data-part={key} key={key}>
            <button
              type="button"
              className="part-grip"
              aria-label={`Move ${title}`}
              aria-describedby="order-hint"
              aria-expanded={arrows === key}
              onClick={() => setArrows(arrows === key ? '' : key)}
              onKeyDown={(event) => {
                const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
                if (!step) return;
                event.preventDefault();
                nudge(event.currentTarget, i, step);
              }}
            >
              <svg viewBox="0 0 10 16" aria-hidden="true"><path d="M2 2h0M8 2h0M2 8h0M8 8h0M2 14h0M8 14h0" /></svg>
            </button>
            {arrows === key && (
              <div className="part-arrows">
                <button type="button" aria-label={`Move up: ${title}`} aria-disabled={i === 0} onClick={(event) => nudge(event.currentTarget, i, -1)}>
                  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" /></svg>
                </button>
                <button type="button" aria-label={`Move down: ${title}`} aria-disabled={i === order.length - 1} onClick={(event) => nudge(event.currentTarget, i, 1)}>
                  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" /></svg>
                </button>
              </div>
            )}
            <Part number={i + 2} title={title} state={states[key]} optional={optional}>{body}</Part>
          </div>
        );
      })}
      <p className="unseen" role="status">{moved}</p>

      {children}
    </form>
  );
}
