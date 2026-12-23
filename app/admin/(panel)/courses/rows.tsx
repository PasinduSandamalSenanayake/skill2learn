// Pieces for the lists in the course form: sections, lectures and questions.

const smallButton =
  'cursor-pointer rounded px-2 py-1 text-sm font-semibold text-slate-600 hover:bg-slate-200 disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent'

export function replaceAt<T>(list: T[], index: number, item: T) {
  return list.map((current, position) => (position === index ? item : current))
}

export function moveUp<T>(list: T[], index: number) {
  const next = [...list]
  ;[next[index - 1], next[index]] = [next[index], next[index - 1]]
  return next
}

/** Moves a row up or down, or removes it. */
export function RowButtons({
  name,
  index,
  count,
  onMove,
  onRemove,
}: {
  name: string
  index: number
  count: number
  /** Swaps the row at this position with the one above it. */
  onMove: (position: number) => void
  onRemove: () => void
}) {
  return (
    <div className="flex shrink-0">
      <button
        type="button"
        aria-label={`Move ${name} up`}
        disabled={index === 0}
        onClick={() => onMove(index)}
        className={smallButton}
      >
        ↑
      </button>
      <button
        type="button"
        aria-label={`Move ${name} down`}
        disabled={index === count - 1}
        onClick={() => onMove(index + 1)}
        className={smallButton}
      >
        ↓
      </button>
      <button type="button" aria-label={`Remove ${name}`} onClick={onRemove} className={smallButton}>
        ✕
      </button>
    </div>
  )
}
