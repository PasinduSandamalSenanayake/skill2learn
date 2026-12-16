'use client'

import { useEffect, useRef, useState } from 'react'
import Icon from './icons'

/** A row that scrolls sideways. Arrows show only when there is more to see. */
export default function Carousel({ label, children }: { label: string; children: React.ReactNode }) {
  const track = useRef<HTMLUListElement>(null)
  const [canGo, setCanGo] = useState({ back: false, forward: false })

  useEffect(() => {
    const row = track.current
    if (!row) return
    const update = () =>
      setCanGo({
        back: row.scrollLeft > 1,
        forward: row.scrollLeft + row.clientWidth < row.scrollWidth - 1,
      })
    const observer = new ResizeObserver(update)
    observer.observe(row)
    row.addEventListener('scroll', update, { passive: true })
    return () => {
      observer.disconnect()
      row.removeEventListener('scroll', update)
    }
  }, [])

  const move = (direction: 1 | -1) => {
    const row = track.current
    row?.scrollBy({ left: direction * row.clientWidth })
  }

  const arrow =
    'absolute top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-900 shadow-lg transition-colors hover:bg-emerald-50 md:flex'

  return (
    <div className="relative">
      <ul
        ref={track}
        aria-label={label}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth [scrollbar-width:none] motion-reduce:scroll-auto"
      >
        {children}
      </ul>
      {canGo.back && (
        <button type="button" aria-label="Previous" onClick={() => move(-1)} className={`${arrow} -left-5`}>
          <Icon name="chevron" className="h-5 w-5 rotate-90" />
        </button>
      )}
      {canGo.forward && (
        <button type="button" aria-label="Next" onClick={() => move(1)} className={`${arrow} -right-5`}>
          <Icon name="chevron" className="h-5 w-5 -rotate-90" />
        </button>
      )}
    </div>
  )
}
