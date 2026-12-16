import { ACCENTS, LAYOUTS } from '@/lib/cv/data';
import { useCv } from './CvContext';
import Sheet from './Sheet';

export default function Preview({ layout, problemCount, onExample, onShowChecks }) {
  const { cv, update } = useCv();
  const total = layout.pages.length;

  return (
    <section className="preview" aria-label="CV preview">
      <div className="preview-bar">
        <fieldset className="choice">
          <legend>Layout</legend>
          {LAYOUTS.map(({ value, label }) => (
            <label key={value}>
              <input type="radio" name="template" value={value} checked={cv.settings.template === value} onChange={() => update('settings.template', value)} />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>
        <fieldset className="swatches">
          <legend>Heading colour</legend>
          {ACCENTS.map(({ value, label }) => (
            <label key={value} title={label}>
              <input type="radio" name="accent" value={value} aria-label={label} checked={cv.settings.accent === value} onChange={() => update('settings.accent', value)} />
              <span style={{ '--c': value }} />
            </label>
          ))}
        </fieldset>
      </div>

      <div className="preview-scroll" tabIndex={0} role="region" aria-label="CV pages">
        <div className="pages">
          {layout.pages.map((items, i) => <Sheet key={i} items={items} number={i + 1} total={total} />)}
        </div>
        {layout.isEmpty && (
          <div className="start">
            <p>Your CV builds here as you type.</p>
            <button type="button" className="btn" onClick={onExample}>See an example</button>
          </div>
        )}
      </div>

      <p className="preview-foot">
        <span>{layout.isEmpty ? '' : `${total} ${total === 1 ? 'page' : 'pages'}, A4`}</span>
        {problemCount > 0 && (
          <button type="button" className="link" onClick={onShowChecks}>
            {problemCount} {problemCount === 1 ? 'thing' : 'things'} to check
          </button>
        )}
      </p>
    </section>
  );
}
