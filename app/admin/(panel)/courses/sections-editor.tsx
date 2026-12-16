'use client'

import { useRef, useState } from 'react'
import type { Section } from '@/lib/courses'
import { inputClass, secondaryButton } from '../../ui'

type LectureRow = { key: string; title: string; duration: string }
type SectionRow = { key: string; title: string; lectures: LectureRow[] }

const smallButton =
  'cursor-pointer rounded px-2 py-1 text-sm font-semibold text-slate-600 hover:bg-slate-200 disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent'

function replaceAt<T>(list: T[], index: number, item: T) {
  return list.map((current, position) => (position === index ? item : current))
}

function moveUp<T>(list: T[], index: number) {
  const next = [...list]
  ;[next[index - 1], next[index]] = [next[index], next[index - 1]]
  return next
}

function RowButtons({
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

export default function SectionsEditor({ initial, error }: { initial: Section[]; error?: string }) {
  const nextKey = useRef(0)
  const newKey = () => `new-${nextKey.current++}`
  const [sections, setSections] = useState<SectionRow[]>(() =>
    initial.map((section, index) => ({
      key: `${index}`,
      title: section.title,
      lectures: section.lectures.map((lecture, position) => ({ key: `${position}`, ...lecture })),
    }))
  )

  const value = sections.map(({ title, lectures }) => ({
    title,
    lectures: lectures.map((lecture) => ({ title: lecture.title, duration: lecture.duration })),
  }))

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold text-slate-800">Course content</legend>
      <input type="hidden" name="sections" value={JSON.stringify(value)} />

      <div className="space-y-4">
        {sections.map((section, index) => {
          const change = (next: Partial<SectionRow>) =>
            setSections(replaceAt(sections, index, { ...section, ...next }))
          const { lectures } = section
          const sectionName = `section ${index + 1}`

          return (
            <div key={section.key} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2">
                <input
                  aria-label={`Title of ${sectionName}`}
                  placeholder={`Section ${index + 1} title`}
                  value={section.title}
                  maxLength={150}
                  onChange={(event) => change({ title: event.target.value })}
                  className={`${inputClass} font-semibold`}
                />
                <RowButtons
                  name={sectionName}
                  index={index}
                  count={sections.length}
                  onMove={(position) => setSections(moveUp(sections, position))}
                  onRemove={() => setSections(sections.filter((item) => item !== section))}
                />
              </div>

              <div className="mt-3 space-y-2 border-l-2 border-slate-200 pl-4">
                {lectures.map((lecture, position) => {
                  const name = `lecture ${position + 1} in ${sectionName}`
                  const changeLecture = (next: Partial<LectureRow>) =>
                    change({ lectures: replaceAt(lectures, position, { ...lecture, ...next }) })

                  return (
                    <div key={lecture.key} className="flex items-center gap-2">
                      <input
                        aria-label={`Title of ${name}`}
                        placeholder="Lecture title"
                        value={lecture.title}
                        maxLength={150}
                        onChange={(event) => changeLecture({ title: event.target.value })}
                        className={inputClass}
                      />
                      <input
                        aria-label={`Length of ${name}, minutes and seconds`}
                        placeholder="05:20"
                        value={lecture.duration}
                        maxLength={6}
                        onChange={(event) => changeLecture({ duration: event.target.value })}
                        className={`${inputClass} !w-20 shrink-0`}
                      />
                      <RowButtons
                        name={name}
                        index={position}
                        count={lectures.length}
                        onMove={(from) => change({ lectures: moveUp(lectures, from) })}
                        onRemove={() =>
                          change({ lectures: lectures.filter((item) => item !== lecture) })
                        }
                      />
                    </div>
                  )
                })}
                <button
                  type="button"
                  onClick={() =>
                    change({ lectures: [...lectures, { key: newKey(), title: '', duration: '' }] })
                  }
                  className="cursor-pointer py-1 text-sm font-semibold text-emerald-700 hover:underline"
                >
                  Add lecture
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={() =>
          setSections([
            ...sections,
            { key: newKey(), title: '', lectures: [{ key: newKey(), title: '', duration: '' }] },
          ])
        }
        className={`${secondaryButton} ${sections.length > 0 ? 'mt-4' : ''}`}
      >
        Add section
      </button>
    </fieldset>
  )
}
