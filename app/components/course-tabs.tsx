'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { Category } from '@/lib/courses'
import Carousel from './carousel'
import Icon from './icons'

/** One row of course cards with a tab for each category. */
export default function CourseTabs({
  categories,
  items,
}: {
  categories: Category[]
  items: { id: string; categoryId: string; card: React.ReactNode }[]
}) {
  const [selectedId, setSelectedId] = useState('')
  const selected = categories.find((category) => category.id === selectedId)
  const shown = selected ? items.filter((item) => item.categoryId === selected.id) : items

  return (
    <>
      <div
        role="group"
        aria-label="Show courses in"
        className="mb-5 flex gap-6 overflow-x-auto border-b border-emerald-200 [scrollbar-width:none]"
      >
        {[{ id: '', name: 'All Courses' }, ...categories].map(({ id, name }) => {
          const current = id === (selected?.id ?? '')
          return (
            <button
              key={id}
              type="button"
              aria-pressed={current}
              onClick={() => setSelectedId(id)}
              className={`shrink-0 cursor-pointer border-b-2 pb-2.5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-600 ${
                current
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-emerald-600'
              }`}
            >
              {name}
            </button>
          )
        })}
      </div>

      {/* The key starts the row from the beginning again for each tab. */}
      <Carousel key={selected?.id ?? ''} label={selected?.name ?? 'All Courses'}>
        {shown.slice(0, 12).map(({ id, card }) => (
          <li
            key={id}
            className="flex w-[82%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-3rem)/4)]"
          >
            {card}
          </li>
        ))}
      </Carousel>

      <Link
        href={selected ? `/courses?category=${selected.id}` : '/courses'}
        className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-emerald-600 hover:text-emerald-700"
      >
        Show all {selected ? `${selected.name} courses` : 'courses'}
        <Icon name="arrow" className="h-4 w-4" />
      </Link>
    </>
  )
}
