'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import Icon from '@/app/components/icons'
import { formatPrice, lectureSummary, type PublicSection } from '@/lib/courses'
import { buyMessage, whatsappLink } from '@/lib/site'
import { askServer, showAuth, useStudent } from '@/lib/student'

/** What /api/lesson answers: the video's address, or why it can't be shown. */
type Answer = { url: string } | { reason: 'login' | 'confirm' | 'buy' | 'missing' | 'offline' }

const solidButton =
  'inline-block cursor-pointer rounded-lg bg-emerald-500 px-5 py-3 font-bold text-white transition-colors hover:bg-emerald-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 disabled:cursor-default disabled:opacity-60'
const lightButton =
  'inline-block cursor-pointer rounded-lg border border-white/60 px-5 py-3 font-bold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 disabled:cursor-default disabled:opacity-60'
const stepButton =
  'cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-white'

type Course = { slug: string; title: string; price: number; sections: PublicSection[] }

/** The video player and the list of lessons. Lesson numbers count every lecture from 1. */
export default function Classroom({ slug, title, price, sections }: Course) {
  const lectures = sections.flatMap((section) => section.lectures)
  const asked = Number(useSearchParams().get('lesson'))
  const lesson =
    Number.isInteger(asked) && asked >= 1 && asked <= lectures.length
      ? asked
      : Math.max(1, lectures.findIndex((lecture) => lecture.hasVideo) + 1)
  const lecture = lectures.at(lesson - 1)
  const hasVideo = Boolean(lecture?.hasVideo)

  const { student, known } = useStudent()
  const [answer, setAnswer] = useState<{ key: string; value: Answer } | null>(null)
  const [tries, setTries] = useState(0)
  const player = useRef<HTMLDivElement>(null)
  // Asks again when the lesson or the student changes, or after "Try again".
  const key = [lesson, student?.email, student?.confirmed, tries].join('|')

  useEffect(() => {
    if (!known || !hasVideo) return
    let current = true
    askServer<Answer>('/api/lesson', { slug, lesson })
      .catch((): Answer => ({ reason: 'offline' }))
      .then((value) => {
        if (current) setAnswer({ key, value })
      })
    return () => {
      current = false
    }
  }, [known, hasVideo, key, slug, lesson])

  // null while it is still loading.
  const shown: Answer | null = !hasVideo
    ? { reason: 'missing' }
    : answer?.key === key
      ? answer.value
      : null

  const previous = lectures.slice(0, lesson - 1).findLastIndex((item) => item.hasVideo) + 1
  const next = lectures.findIndex((item, index) => index >= lesson && item.hasVideo) + 1
  const firstLesson = sections.map((_, i) =>
    sections.slice(0, i).reduce((total, section) => total + section.lectures.length, 1)
  )

  function open(number: number) {
    window.history.pushState(null, '', `?lesson=${number}`)
    player.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:py-8">
      <div className="min-w-0">
        <Link
          href={`/courses/${slug}`}
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:text-emerald-800"
        >
          <Icon name="chevron" className="h-4 w-4 rotate-90" /> {title}
        </Link>

        <div
          ref={player}
          className="relative aspect-video w-full scroll-mt-4 overflow-hidden rounded-xl bg-slate-900 shadow-lg"
        >
          {shown && 'url' in shown ? (
            <iframe
              key={shown.url}
              src={shown.url}
              title={lecture?.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              // Bunny checks which site the player is on, so this must not hide it.
              referrerPolicy="strict-origin-when-cross-origin"
              className="absolute inset-0 h-full w-full border-0"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center overflow-y-auto p-5 text-center text-white sm:p-8">
              <div role="status" className="max-w-md">
                <Notice
                  answer={shown}
                  course={{ slug, title, price, sections }}
                  lesson={lesson}
                  email={student?.email}
                  onRetry={() => setTries(tries + 1)}
                  onAnswer={(value) => setAnswer({ key, value })}
                />
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-500">
              {lectures.length > 0 ? `Lesson ${lesson} of ${lectures.length}` : 'No lessons yet'}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              {lecture?.title ?? 'The lessons are on their way'}
            </h1>
          </div>
          <div className="flex gap-2">
            <button type="button" disabled={!previous} onClick={() => open(previous)} className={stepButton}>
              Previous
            </button>
            <button type="button" disabled={!next} onClick={() => open(next)} className={stepButton}>
              Next lesson
            </button>
          </div>
        </div>
      </div>

      <aside className="lg:sticky lg:top-6 lg:self-start">
        <nav aria-label="Lessons" className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <h2 className="border-b border-slate-200 px-4 py-3 font-bold text-slate-900">Course content</h2>
          <div className="lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
            {sections.map((section, i) => (
              <div key={i} className="border-b border-slate-200 last:border-b-0">
                <h3 className="bg-slate-50 px-4 py-3 text-sm font-bold text-slate-900">
                  {section.title}
                  <span className="mt-0.5 block font-normal text-slate-500">{lectureSummary([section])}</span>
                </h3>
                <ol>
                  {section.lectures.map((item, j) => {
                    const number = firstLesson[i] + j
                    const current = number === lesson
                    return (
                      <li key={j}>
                        {item.hasVideo ? (
                          <button
                            type="button"
                            aria-current={current ? 'true' : undefined}
                            onClick={() => open(number)}
                            className={`flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-600 ${
                              current ? 'bg-emerald-50 text-emerald-900' : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <Icon
                              name="play"
                              className={`mt-0.5 h-4 w-4 ${current ? 'text-emerald-600' : 'text-slate-400'}`}
                            />
                            <span className="flex-1">
                              <span className={current ? 'font-bold' : undefined}>
                                {number}. {item.title}
                              </span>
                              {item.preview && (
                                <span className="ml-2 inline-block rounded bg-emerald-100 px-1.5 py-0.5 text-xs font-bold text-emerald-800">
                                  Preview
                                </span>
                              )}
                            </span>
                            <span className="tabular-nums text-slate-500">{item.duration}</span>
                          </button>
                        ) : (
                          <div className="flex items-start gap-3 px-4 py-3 text-sm text-slate-500">
                            <Icon name="clock" className="mt-0.5 h-4 w-4 text-slate-400" />
                            <span className="flex-1">
                              {number}. {item.title}
                              <span className="block text-xs">Video coming soon</span>
                            </span>
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ol>
              </div>
            ))}
          </div>
        </nav>
      </aside>
    </div>
  )
}

/** What the player shows instead of a video: loading, or what to do to watch. */
function Notice({
  answer,
  course,
  lesson,
  email,
  onRetry,
  onAnswer,
}: {
  answer: Answer | null
  course: Course
  lesson: number
  email?: string
  onRetry: () => void
  /** Shows a newer answer, such as the one after "I've confirmed it". */
  onAnswer: (answer: Answer) => void
}) {
  const [checking, setChecking] = useState(false)
  const [notYet, setNotYet] = useState(false)

  if (!answer) return <p className="animate-pulse text-slate-300">Loading the video…</p>
  if ('url' in answer) return null

  async function checkAgain() {
    setChecking(true)
    setNotYet(false)
    // Asks Firebase again, because the login only learns about the confirmation then.
    const value = await askServer<Answer>('/api/lesson', { slug: course.slug, lesson }, true).catch(
      (): Answer => ({ reason: 'offline' })
    )
    setChecking(false)
    setNotYet('reason' in value && value.reason === 'confirm')
    onAnswer(value)
  }

  const heading = 'text-xl font-bold sm:text-2xl'
  const text = 'mt-2 text-sm leading-relaxed text-slate-300 sm:text-base [overflow-wrap:anywhere]'
  const buttons = 'mt-5 flex flex-wrap justify-center gap-3'

  switch (answer.reason) {
    case 'login':
      return (
        <>
          <h2 className={heading}>Log in to watch this lesson</h2>
          <p className={text}>
            {course.price === 0
              ? 'This course is free. Join or log in to start watching.'
              : 'Log in to keep watching, or join to see how to get this course.'}
          </p>
          <div className={buttons}>
            <button type="button" onClick={() => showAuth('login')} className={solidButton}>
              Log in
            </button>
            <button type="button" onClick={() => showAuth('signup')} className={lightButton}>
              Join Us
            </button>
          </div>
        </>
      )
    case 'confirm':
      return (
        <>
          <h2 className={heading}>Confirm your email to watch</h2>
          <p className={text}>
            Open the link we emailed to <span className="font-bold text-white">{email}</span>, then come
            back here. Check your spam folder too.
          </p>
          {notYet && (
            <p className="mt-3 rounded-lg bg-amber-100 px-3.5 py-2.5 text-sm text-amber-900">
              We can’t see the confirmation yet. Open the link in the email, then try again.
            </p>
          )}
          <div className={buttons}>
            <button type="button" disabled={checking} onClick={checkAgain} className={solidButton}>
              {checking ? 'Checking…' : 'I’ve confirmed it'}
            </button>
            <button type="button" onClick={() => showAuth('confirm')} className={lightButton}>
              Send the link again
            </button>
          </div>
        </>
      )
    case 'buy': {
      const link = email && whatsappLink(buyMessage(course.title, formatPrice(course.price), email))
      return (
        <>
          <h2 className={heading}>This lesson is part of the full course</h2>
          <p className={text}>
            Get every lesson for {formatPrice(course.price)}. Message us on WhatsApp to pay by bank
            transfer, and we’ll open the course for <span className="font-bold text-white">{email}</span>.
          </p>
          <div className={buttons}>
            {link ? (
              <a href={link} target="_blank" rel="noopener noreferrer" className={solidButton}>
                Buy on WhatsApp
              </a>
            ) : (
              <p className="font-bold text-slate-300">Buying opens soon.</p>
            )}
          </div>
        </>
      )
    }
    case 'missing':
      return (
        <>
          <h2 className={heading}>This video isn’t ready yet</h2>
          <p className={text}>We’re still adding it. Please check back soon.</p>
        </>
      )
    default:
      return (
        <>
          <h2 className={heading}>The video couldn’t be loaded</h2>
          <p className={text}>Check your internet connection, then try again.</p>
          <div className={buttons}>
            <button type="button" onClick={onRetry} className={solidButton}>
              Try again
            </button>
          </div>
        </>
      )
  }
}
