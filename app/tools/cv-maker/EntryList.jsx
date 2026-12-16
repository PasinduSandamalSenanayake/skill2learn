import { useRef } from 'react';
import { flushSync } from 'react-dom';
import { blankEntry, setIn } from '@/lib/cv/data';
import { hasText } from '@/lib/cv/layout';
import { useCv } from './CvContext';

/** A list of jobs, qualifications or certificates that can grow, shrink and be reordered. */
export default function EntryList({ list, title, addLabel, children }) {
  const { cv, update, replaceCv } = useCv();
  const entries = cv[list];
  const box = useRef(null);
  const addButton = useRef(null);

  function add() {
    flushSync(() => update(list, [...entries, blankEntry(list)]));
    box.current.lastElementChild.querySelector('[data-field]').focus();
  }

  function remove(index) {
    const rest = entries.filter((_, i) => i !== index);
    const next = rest.length ? rest : [blankEntry(list)];
    if (hasText(entries[index])) replaceCv(setIn(cv, list, next), `${title} ${index + 1} removed.`);
    else update(list, next);
    addButton.current.focus();
  }

  function move(index, step) {
    const next = [...entries];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    flushSync(() => update(list, next));
    // Keep focus on the entry that moved.
    const tools = box.current.children[index + step].querySelector('.entry-tools');
    (tools.querySelector(`[data-step="${step}"]:enabled`) || tools.querySelector('button:enabled')).focus();
  }

  return (
    <>
      <div className="entries" ref={box}>
        {entries.map((entry, i) => {
          const heading = `${title} ${i + 1}`;
          return (
            <div className="entry" role="group" aria-label={heading} key={i}>
              <div className="entry-head">
                <h3>{heading}</h3>
                <div className="entry-tools">
                  {entries.length > 1 && (
                    <>
                      <button type="button" data-step="-1" disabled={i === 0} aria-label={`Move up: ${heading}`} onClick={() => move(i, -1)}>Move up</button>
                      <button type="button" data-step="1" disabled={i === entries.length - 1} aria-label={`Move down: ${heading}`} onClick={() => move(i, 1)}>Move down</button>
                    </>
                  )}
                  <button type="button" aria-label={`Remove: ${heading}`} onClick={() => remove(i)}>Remove</button>
                </div>
              </div>
              <div className="cells">{children(`${list}.${i}`)}</div>
            </div>
          );
        })}
      </div>
      <button type="button" className="btn add" ref={addButton} onClick={add}>{addLabel}</button>
    </>
  );
}
