'use client'

import { useEffect, useId, useRef, useState } from 'react'

/**
 * A button that opens a panel of links. The panel closes when something in it is
 * used, on Escape, and when the visitor clicks or tabs away.
 */
export default function Menu({
  button,
  buttonLabel,
  buttonClass,
  className = 'relative',
  panelClass,
  children,
}: {
  button: React.ReactNode
  /** Needed when the button only shows an icon. */
  buttonLabel?: string
  buttonClass: string
  className?: string
  panelClass: string
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const panelId = useId()

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      trigger.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div
      ref={root}
      className={className}
      onBlur={(event) => {
        const next = event.relatedTarget
        if (next && !event.currentTarget.contains(next)) setOpen(false)
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={buttonLabel}
        onClick={() => setOpen(!open)}
        className={`cursor-pointer ${buttonClass}`}
      >
        {button}
      </button>
      <div
        id={panelId}
        hidden={!open}
        onClick={(event) => {
          if ((event.target as Element).closest('a, button')) setOpen(false)
        }}
        className={`absolute z-40 border border-slate-200 bg-white shadow-xl ${panelClass}`}
      >
        {children}
      </div>
    </div>
  )
}
