import { lookUpLink } from "@/lib/subtitles/meanings";

// One subtitle line with the word highlighted.
function Line({ place, files, showFile }) {
  const [f, l, start, length] = place;
  const { t, s } = files[f].lines[l];
  return (
    <>
      <small>
        {t}
        {showFile && files.length > 1 ? ` ${files[f].name}` : ""}
      </small>
      {s.slice(0, start)}
      <mark>{s.slice(start, start + length)}</mark>
      {s.slice(start + length)}
    </>
  );
}

export default function WordRow({
  word,
  places,
  most,
  files,
  meaning,
  known,
  open,
  language,
  explainIn,
  onOpen,
  onKnown,
}) {
  const others = word.forms.filter((f) => f.w !== word.w).map((f) => f.w);
  return (
    <li>
      <span>
        <button className="w" aria-expanded={open} title="Show every line with this word" onClick={onOpen}>
          {word.w}
        </button>
        {others.length > 0 && <span className="f">{others.join(", ")}</span>}
      </span>
      <span className="n">
        <i style={{ width: Math.max(4, (places.length / most) * 60) }} />
        {places.length}×
      </span>
      <span className="c">
        {meaning ? (
          <span className="m">
            {meaning.m}
            {meaning.p && <em>{meaning.p}</em>}
          </span>
        ) : (
          <a
            className="g"
            href={lookUpLink(word.w, language, explainIn)}
            target="_blank"
            rel="noopener"
            aria-label={`Look up ${word.w} online`}
          >
            Look up
          </a>
        )}
        <Line place={places[0]} files={files} />
      </span>
      <button
        className="k"
        aria-label={known ? `Remove ${word.w} from known words` : `Add ${word.w} to known words`}
        onClick={onKnown}
      >
        {known ? "Not known" : "I know it"}
      </button>
      {open && (
        <ul className="all">
          {places.slice(0, 50).map((place, i) => (
            <li key={i}>
              <Line place={place} files={files} showFile />
            </li>
          ))}
          {places.length > 50 && <li>and {places.length - 50} more</li>}
        </ul>
      )}
    </li>
  );
}
