import { getIn } from '@/lib/cv/data';
import { useCv } from './CvContext';

/** One labelled cell of the form. path says which part of the CV it edits. */
export function Field({ label, path, optional, wide, rows, type = 'text', ...rest }) {
  const { cv, update } = useCv();
  const props = {
    ...rest,
    'data-field': path,
    value: getIn(cv, path),
    onChange: (event) => update(path, event.target.value),
  };
  return (
    <label className={wide ? 'cell wide' : 'cell'}>
      <span>{label}{optional && <> <i>optional</i></>}</span>
      {rows ? <textarea rows={rows} {...props} /> : <input type={type} {...props} />}
    </label>
  );
}

export function Select({ label, path, options }) {
  const { cv, update } = useCv();
  return (
    <label className="cell wide">
      <span>{label}</span>
      <select data-field={path} value={getIn(cv, path)} onChange={(event) => update(path, event.target.value)}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

export function Checkbox({ label, path }) {
  const { cv, update } = useCv();
  return (
    <label className="check">
      <input type="checkbox" data-field={path} checked={getIn(cv, path)} onChange={(event) => update(path, event.target.checked)} />
      {' '}{label}
    </label>
  );
}
