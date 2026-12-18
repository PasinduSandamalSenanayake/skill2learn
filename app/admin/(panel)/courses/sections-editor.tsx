'use client'

import { useRef, useState } from 'react'
import type { Video } from '@/lib/bunny'
import { formatDuration, type Section } from '@/lib/courses'
import { inputClass, secondaryButton } from '../../ui'

type LectureRow = { key: string; title: string; duration: string; videoId: string; preview: boolean }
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

/** Bunny names an uploaded video after its file, so "Intro.mp4" becomes "Intro". */
function lectureTitle(video: Video) {
  return video.title.replace(/\.(mp4|mov|m4v|mkv|webm|avi|wmv)$/i, '').trim()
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

/** A list of the library's videos, or a box for a video ID when the list can't be loaded. */
function VideoPicker({
  name,
  value,
  videos,
  onChange,
}: {
  name: string
  value: string
  videos: Video[] | null
  onChange: (videoId: string) => void
}) {
  if (!videos) {
    return (
      <input
        aria-label={`Bunny video ID for ${name}`}
        placeholder="Bunny video ID (optional)"
        value={value}
        maxLength={60}
        onChange={(event) => onChange(event.target.value.trim())}
        className={`${inputClass} font-mono`}
      />
    )
  }

  const groups = new Map<string, Video[]>()
  for (const video of videos) groups.set(video.collection, [...(groups.get(video.collection) ?? []), video])
  const option = (video: Video) => (
    <option key={video.id} value={video.id}>
      {video.title} ({formatDuration(video.seconds)}){video.ready ? '' : ' – still processing'}
    </option>
  )

  return (
    <select
      aria-label={`Video for ${name}`}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={inputClass}
    >
      <option value="">No video yet</option>
      {value && !videos.some((video) => video.id === value) && (
        <option value={value}>A video that’s no longer in Bunny</option>
      )}
      {groups.size === 1 && groups.has('')
        ? videos.map(option)
        : [...groups].map(([collection, list]) => (
            <optgroup key={collection} label={collection || 'Not in a collection'}>
              {list.map(option)}
            </optgroup>
          ))}
    </select>
  )
}

export default function SectionsEditor({
  initial,
  error,
  videos,
}: {
  initial: Section[]
  error?: string
  /** The Bunny library's videos, or null when they couldn't be loaded. */
  videos: Video[] | null
}) {
  const nextKey = useRef(0)
  const newKey = () => `new-${nextKey.current++}`
  const emptyLecture = (): LectureRow => ({ key: newKey(), title: '', duration: '', videoId: '', preview: false })
  const [sections, setSections] = useState<SectionRow[]>(() =>
    initial.map((section, index) => ({
      key: `${index}`,
      title: section.title,
      lectures: section.lectures.map((lecture, position) => ({
        key: `${position}`,
        title: lecture.title,
        duration: lecture.duration,
        videoId: lecture.videoId ?? '',
        preview: Boolean(lecture.preview),
      })),
    }))
  )

  const value = sections.map(({ title, lectures }) => ({
    title,
    lectures: lectures.map(({ title, duration, videoId, preview }) => ({ title, duration, videoId, preview })),
  }))
  const used = new Set(sections.flatMap((section) => section.lectures.map((lecture) => lecture.videoId)))
  const collections = [...new Set((videos ?? []).map((video) => video.collection).filter(Boolean))]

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

          /** Adds a lecture for each video in the collection that the course doesn't use yet. */
          function addCollection(collection: string) {
            const added = (videos ?? [])
              .filter((video) => video.collection === collection && !used.has(video.id))
              .map((video) => ({
                ...emptyLecture(),
                title: lectureTitle(video),
                duration: video.seconds > 0 ? formatDuration(video.seconds) : '',
                videoId: video.id,
              }))
            const filled = lectures.filter((lecture) => lecture.title || lecture.duration || lecture.videoId)
            change({ lectures: [...filled, ...added] })
          }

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

                  function pickVideo(videoId: string) {
                    const video = videos?.find((item) => item.id === videoId)
                    const old = videos?.find((item) => item.id === lecture.videoId)
                    // Fill in the title and length, unless they were typed by hand.
                    const untouched = (current: string, fromOld?: string) => !current || current === fromOld
                    changeLecture({
                      videoId,
                      ...(video &&
                        untouched(lecture.title, old && lectureTitle(old)) && { title: lectureTitle(video) }),
                      ...(video &&
                        video.seconds > 0 &&
                        untouched(lecture.duration, old && formatDuration(old.seconds)) && {
                          duration: formatDuration(video.seconds),
                        }),
                    })
                  }

                  return (
                    <div key={lecture.key} className="space-y-2 rounded-lg border border-slate-200 bg-white p-2.5">
                      <div className="flex items-center gap-2">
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
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        <div className="min-w-0 flex-1 basis-64">
                          <VideoPicker name={name} value={lecture.videoId} videos={videos} onChange={pickVideo} />
                        </div>
                        <label className="flex shrink-0 cursor-pointer items-center gap-2 text-sm text-slate-700">
                          <input
                            type="checkbox"
                            checked={lecture.preview}
                            onChange={(event) => changeLecture({ preview: event.target.checked })}
                            className="h-4 w-4 cursor-pointer accent-emerald-700"
                          />
                          Free preview
                        </label>
                      </div>
                    </div>
                  )
                })}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  <button
                    type="button"
                    onClick={() => change({ lectures: [...lectures, emptyLecture()] })}
                    className="cursor-pointer py-1 text-sm font-semibold text-emerald-700 hover:underline"
                  >
                    Add lecture
                  </button>
                  {collections.length > 0 && (
                    <select
                      aria-label={`Add every video from a Bunny collection to ${sectionName}`}
                      value=""
                      onChange={(event) => addCollection(event.target.value)}
                      className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm font-semibold text-emerald-700"
                    >
                      <option value="">Add all videos from a collection…</option>
                      {collections.map((collection) => (
                        <option key={collection} value={collection}>
                          {collection}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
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
        onClick={() => setSections([...sections, { key: newKey(), title: '', lectures: [emptyLecture()] }])}
        className={`${secondaryButton} ${sections.length > 0 ? 'mt-4' : ''}`}
      >
        Add section
      </button>
    </fieldset>
  )
}
