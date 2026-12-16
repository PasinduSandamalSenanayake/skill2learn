/** "Before you send it": lists what is missing, each linked to its field. */
export default function Checks({ layout, problems, onSelect }) {
  let lead = 'Nothing is missing. Read it once more for spelling, then download it.';
  if (layout.isEmpty) lead = 'Anything missing from your CV will be listed here.';
  else if (problems.length) lead = 'Select an item to go to that part of the form.';

  return (
    <section className="checks" id="checks" aria-labelledby="checks-title" tabIndex={-1}>
      <h2 id="checks-title">Before you send it</h2>
      <p>{lead}</p>
      {layout.needsPrint && (
        <p>
          Your CV uses letters outside the standard PDF fonts, such as Sinhala or Tamil, so Download PDF opens
          your browser’s print window. Choose “Save as PDF” there.
        </p>
      )}
      {problems.length > 0 && (
        <ul>
          {problems.map(({ text, field }) => (
            <li key={text}><button type="button" onClick={() => onSelect(field)}>{text}</button></li>
          ))}
        </ul>
      )}
    </section>
  );
}
