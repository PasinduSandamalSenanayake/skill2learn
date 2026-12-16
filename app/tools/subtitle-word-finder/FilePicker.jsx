import { useEffect, useRef, useState } from "react";

export default function FilePicker({ files, note, onAdd, onRemove }) {
  const [over, setOver] = useState(false);
  const add = useRef(onAdd);

  useEffect(() => {
    add.current = onAdd;
  });

  // Files can be dropped anywhere on the page.
  useEffect(() => {
    const hasFiles = (e) => e.dataTransfer.types.includes("Files"); // not dragged text
    const dragOver = (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      setOver(true);
    };
    const dragLeave = (e) => {
      if (!e.relatedTarget) setOver(false);
    };
    const drop = (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      setOver(false);
      if (e.dataTransfer.files.length) add.current([...e.dataTransfer.files]);
    };
    window.addEventListener("dragover", dragOver);
    window.addEventListener("dragleave", dragLeave);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragover", dragOver);
      window.removeEventListener("dragleave", dragLeave);
      window.removeEventListener("drop", drop);
    };
  }, []);

  return (
    <div className="band picker">
      <div id="drop" className={over ? "over" : ""}>
        <label>
          Open subtitle files
          <input
            id="pick"
            type="file"
            multiple
            accept=".srt,.vtt,.txt"
            onChange={(e) => {
              const picked = [...e.target.files];
              e.target.value = "";
              onAdd(picked);
            }}
          />
        </label>
        <p>Or drop .srt or .vtt files here. They are read in your browser and are not uploaded.</p>
      </div>
      <div id="files">
        {files.map((f, i) => (
          <span key={f.name}>
            {f.name}
            <button aria-label={`Remove ${f.name}`} onClick={() => onRemove(i)}>
              Remove
            </button>
          </span>
        ))}
      </div>
      <p id="note" role="status">
        {note}
      </p>
    </div>
  );
}
