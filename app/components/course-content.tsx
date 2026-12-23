'use client'

import Link from 'next/link'
import { useId, useState } from 'react'
import { lectureSummary, plural, type PublicSection } from '@/lib/courses'
import Icon from './icons'

/**
 * The list of sections and lectures. The first section starts open. With `slug`, free
 * preview lectures link to the classroom.
 */
export default function CourseContent({ sections, slug }: { sections: PublicSection[]; slug?: string }) {
  // Where each section's lesson numbers start: they count every lecture from 1.
  const firstLesson = sections.map((_, i) =>
    sections.slice(0, i).reduce((total, section) => total + section.lectures.length, 1)
  )
  const [open, setOpen] = useState(() => sections.map((_, i) => i === 0))
  const id = useId()
  const allOpen = open.every(Boolean)

  return (
    <section>
      <h2 className="text-2xl font-bold tracking-tight text-slate-900">Course Content</h2>
      <div className="mb-3 mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm">
        <p className="text-slate-600">
          {plural(sections.length, 'section')} • {lectureSummary(sections)}
        </p>
        <button
          type="button"
          onClick={() => setOpen(sections.map(() => !allOpen))}
          className="cursor-pointer font-bold text-emerald-600 hover:text-emerald-700"
        >
          {allOpen ? 'Collapse all sections' : 'Expand all sections'}
        </button>
      </div>

      <div className="divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white">
        {sections.map((section, i) => (
          <div key={i}>
            <h3>
              <button
                type="button"
                aria-expanded={open[i]}
                aria-controls={`${id}-${i}`}
                onClick={() => setOpen(open.map((value, j) => (i === j ? !value : value)))}
                className="flex w-full cursor-pointer items-center gap-3 bg-slate-50 px-4 py-4 text-left transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-600 sm:px-5"
              >
                <Icon
                  name="chevron"
                  className={`h-4 w-4 transition-transform ${open[i] ? 'rotate-180' : ''}`}
                />
                <span className="flex flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <span className="font-bold text-slate-900">{section.title}</span>
                  <span className="shrink-0 text-sm text-slate-500">
                    {lectureSummary([section])}
                  </span>
                </span>
              </button>
            </h3>
            <ul id={`${id}-${i}`} hidden={!open[i]} className="py-2">
              {section.lectures.map((lecture, j) => (
                <li
                  key={j}
                  className="flex items-start gap-4 px-4 py-2.5 text-sm text-slate-600 sm:px-5"
                >
                  <Icon name="play" className="h-5 w-5 text-emerald-500" />
                  <span className="flex-1">{lecture.title}</span>
                  {slug && lecture.preview && (
                    <Link
                      href={`/courses/${slug}/learn?lesson=${firstLesson[i] + j}`}
                      className="font-bold text-emerald-700 underline underline-offset-4 hover:text-emerald-800"
                    >
                      Preview
                    </Link>
                  )}
                  <span className="tabular-nums text-slate-500">{lecture.duration}</span>
                </li>
              ))}
              {section.questions > 0 && (
                <li className="flex items-start gap-4 px-4 py-2.5 text-sm text-slate-600 sm:px-5">
                  <Icon name="test" className="h-5 w-5 text-emerald-500" />
                  <span className="flex-1">Section test</span>
                  <span className="text-slate-500">{plural(section.questions, 'question')}</span>
                </li>
              )}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
