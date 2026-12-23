'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import Icon from '@/app/components/icons'
import type { OpenTest } from '@/lib/access'
import {
  currentPrice,
  formatPrice,
  lectureSummary,
  plural,
  priceText,
  type Priced,
  type PublicSection,
} from '@/lib/courses'
import { buyMessage, whatsappLink } from '@/lib/site'
import { askServer, showAuth, useStudent } from '@/lib/student'
import SectionTest from './section-test'

/** What /api/lesson and /api/test answer: a video's address, a test, or why it can't be shown. */
type Answer = { url: string } | OpenTest | { reason: 'login' | 'confirm' | 'buy' | 'missing' | 'offline' }
/**
 * What /api/progress answers: lessons the student may tick, and has ticked, and the sections
 * whose test they have passed. null when it failed.
 */
type Progress =
  | { open: number[]; watched: number[]; passed: number[] }
  | { open: null; watched: null; passed: null }

const solidButton =
  'inline-block cursor-pointer rounded-lg bg-emerald-500 px-5 py-3 font-bold text-white transition-colors hover:bg-emerald-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 disabled:cursor-default disabled:opacity-60'
const lightButton =
  'inline-block cursor-pointer rounded-lg border border-white/60 px-5 py-3 font-bold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 disabled:cursor-default disabled:opacity-60'
const stepButton =
  'cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-white'

type Course = Priced & { slug: string; title: string; sections: PublicSection[] }

/**
 * The video player or a section's test, and the list of lessons. Lesson numbers count every
 * lecture from 1, and a test has its section's number.
 */
export default function Classroom({ slug, title, price, salePrice, sections }: Course) {
  const lectures = sections.flatMap((section) => section.lectures)
  const address = useSearchParams()
  const askedTest = Number(address.get('test'))
  /** The section whose test is open, or 0 when a lesson is. */
  const test = sections[askedTest - 1]?.questions ? askedTest : 0
  const asked = Number(address.get('lesson'))
  const lesson =
    Number.isInteger(asked) && asked >= 1 && asked <= lectures.length
      ? asked
      : Math.max(1, lectures.findIndex((lecture) => lecture.hasVideo) + 1)
  const lecture = lectures.at(lesson - 1)
  const ready = test > 0 || Boolean(lecture?.hasVideo)

  const { student, known } = useStudent()
  const [answer, setAnswer] = useState<{ key: string; value: Answer } | null>(null)
  const [tries, setTries] = useState(0)
  const player = useRef<HTMLDivElement>(null)
  // Asks again when the lesson or the student changes, or after "Try again".
  const key = [test ? `test ${test}` : lesson, student?.email, student?.confirmed, tries].join('|')
  const email = student?.email

  useEffect(() => {
    if (!known || !ready) return
    let current = true
    askForAnswer(slug, lesson, test).then((value) => {
      if (current) setAnswer({ key, value })
    })
    return () => {
      current = false
    }
  }, [known, ready, key, slug, lesson, test])

  // null while it is still loading.
  const shown: Answer | null = !ready
    ? { reason: 'missing' }
    : answer?.key === key
      ? answer.value
      : null
  const videoUrl = shown && 'url' in shown ? shown.url : null

  // The lessons the student may tick, and has ticked. null when no one is logged in, or
  // while loading.
  const [progress, setProgress] = useState<{
    email: string
    open: number[]
    watched: number[]
    passed: number[]
  } | null>(null)
  const mine = email && progress?.email === email ? progress : null
  const watched = mine && new Set(mine.watched)
  const tickable = mine && new Set(mine.open)
  const passed = mine && new Set(mine.passed)
  const videoLessons = lectures.filter((item) => item.hasVideo).length
  const tests = sections.filter((section) => section.questions > 0).length
  // Only the answer to the newest change may update the ticks.
  const changes = useRef(0)

  useEffect(() => {
    if (!email) return
    let current = true
    askServer<Progress>('/api/progress', { slug })
      .then((saved) => {
        if (current && saved.open) setProgress({ email, ...saved })
      })
      .catch(() => {}) // No ticks this time. The video still plays.
    return () => {
      current = false
    }
  }, [email, slug])

  /** Ticks a lesson as watched, or takes the tick off. */
  function mark(number: number, value: boolean) {
    if (!email || !watched || !tickable?.has(number)) return
    const change = ++changes.current
    const show = (list: number[]) =>
      setProgress((now) => (now?.email === email && change === changes.current ? { ...now, watched: list } : now))

    const before = [...watched]
    show(value ? [...before, number] : before.filter((item) => item !== number))
    askServer<Progress>('/api/progress', { slug, lesson: number, watched: value })
      .catch((): Progress => ({ open: null, watched: null, passed: null }))
      .then((answer) => show(answer.watched ?? before)) // Puts the tick back if it wasn't saved.
  }

  // Ticks the lesson by itself once 90% of the video has played.
  const onFinished = useEffectEvent(() => {
    if (tickable?.has(lesson) && !watched?.has(lesson)) mark(lesson, true)
  })
  const frame = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    if (!videoUrl || !email) return
    let finished = false
    function onMessage(event: MessageEvent) {
      const video = frame.current?.contentWindow
      if (!video || event.source !== video || finished) return
      const message = playerMessage(event.data)
      if (message?.event === 'ready') followPlayer(video)
      const { seconds = 0, duration = 0 } = message?.value ?? {}
      const nearEnd = message?.event === 'timeupdate' && duration > 0 && seconds >= duration * 0.9
      if (message?.event === 'ended' || nearEnd) {
        finished = true
        onFinished()
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [videoUrl, email])

  const firstLesson = sections.map((_, i) =>
    sections.slice(0, i).reduce((total, section) => total + section.lectures.length, 1)
  )
  // Everything in the course in order: each section's lessons, then its test.
  const steps = sections.flatMap((section, i) => [
    ...section.lectures.map((item, j) => ({ kind: 'lesson', number: firstLesson[i] + j, ready: item.hasVideo })),
    ...(section.questions > 0 ? [{ kind: 'test', number: i + 1, ready: true }] : []),
  ])
  const at = steps.findIndex(({ kind, number }) => kind === (test ? 'test' : 'lesson') && number === (test || lesson))
  const previous = steps.slice(0, Math.max(0, at)).findLast((step) => step.ready)
  const next = steps.slice(at + 1).find((step) => step.ready)

  function open(step: { kind: string; number: number }) {
    window.history.pushState(null, '', `?${step.kind}=${step.number}`)
    player.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }

  const done = test ? passed?.has(test) : watched?.has(lesson)
  const heading = (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-500">
          {test
            ? `Section ${test} of ${sections.length}`
            : lectures.length > 0
              ? `Lesson ${lesson} of ${lectures.length}`
              : 'No lessons yet'}
          {done && (
            <span className="ml-2 inline-flex items-center gap-1 text-emerald-700">
              <Icon name="check" className="h-4 w-4" /> {test ? 'Passed' : 'Watched'}
            </span>
          )}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          {test ? `Test: ${sections[test - 1].title}` : (lecture?.title ?? 'The lessons are on their way')}
        </h1>
      </div>
      <div className="flex gap-2">
        <button type="button" disabled={!previous} onClick={() => previous && open(previous)} className={stepButton}>
          Previous
        </button>
        <button type="button" disabled={!next} onClick={() => next && open(next)} className={stepButton}>
          {next?.kind === 'test' ? 'Take the test' : 'Next lesson'}
        </button>
      </div>
    </div>
  )

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:py-8">
      <div className="min-w-0">
        <Link
          href={`/courses/${slug}`}
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:text-emerald-800"
        >
          <Icon name="chevron" className="h-4 w-4 rotate-90" /> {title}
        </Link>

        {test > 0 && <div className="mb-5">{heading}</div>}
        <div ref={player} className="scroll-mt-4">
          {shown && 'questions' in shown ? (
            <SectionTest
              key={key}
              slug={slug}
              section={test}
              test={shown}
              onPassed={() =>
                setProgress((now) => (now && now.email === email ? { ...now, passed: [...now.passed, test] } : now))
              }
              onStopped={(reason) => setAnswer({ key, value: { reason } })}
              onReload={() => setTries(tries + 1)}
            />
          ) : (
            <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-900 shadow-lg">
              {shown && 'url' in shown ? (
                <iframe
                  ref={frame}
                  key={shown.url}
                  src={shown.url}
                  // In case the player was ready before this page started listening.
                  onLoad={(event) => event.currentTarget.contentWindow && followPlayer(event.currentTarget.contentWindow)}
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
                      course={{ slug, title, price, salePrice, sections }}
                      isTest={test > 0}
                      email={student?.email}
                      onRetry={() => setTries(tries + 1)}
                      onCheck={() => askForAnswer(slug, lesson, test, true)}
                      onAnswer={(value) => setAnswer({ key, value })}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        {!test && <div className="mt-5">{heading}</div>}
      </div>

      <aside className="lg:sticky lg:top-6 lg:self-start">
        <nav aria-label="Lessons" className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-4 py-3">
            <h2 className="font-bold text-slate-900">Course content</h2>
            {/* Only once the whole course is theirs, so it doesn't count lessons they can't watch. */}
            {watched && passed && tickable?.size === videoLessons && (
              <DoneCount watched={watched.size} lessons={videoLessons} passed={passed.size} tests={tests} />
            )}
          </div>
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
                    const current = !test && number === lesson
                    return (
                      <li
                        key={j}
                        className={`flex items-start transition-colors ${
                          current ? 'bg-emerald-50 text-emerald-900' : item.hasVideo ? 'text-slate-700 hover:bg-slate-50' : ''
                        }`}
                      >
                        {watched && tickable?.has(number) && (
                          <Tick
                            checked={watched.has(number)}
                            label={`Watched lesson ${number}: ${item.title}`}
                            onChange={(value) => mark(number, value)}
                          />
                        )}
                        {item.hasVideo ? (
                          <button
                            type="button"
                            aria-current={current ? 'true' : undefined}
                            onClick={() => open({ kind: 'lesson', number })}
                            className={`flex flex-1 cursor-pointer items-start gap-3 py-3 pr-4 text-left text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-600 ${
                              tickable?.has(number) ? 'pl-2' : 'pl-4'
                            }`}
                          >
                            {!tickable?.has(number) && (
                              <Icon
                                name="play"
                                className={`mt-0.5 h-4 w-4 ${current ? 'text-emerald-600' : 'text-slate-400'}`}
                              />
                            )}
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
                          <div className="flex flex-1 items-start gap-3 px-4 py-3 text-sm text-slate-500">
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
                  {section.questions > 0 && (
                    <li>
                      <button
                        type="button"
                        aria-current={test === i + 1 ? 'true' : undefined}
                        onClick={() => open({ kind: 'test', number: i + 1 })}
                        className={`flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-600 ${
                          test === i + 1 ? 'bg-emerald-50 text-emerald-900' : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {passed?.has(i + 1) ? (
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                            <Icon name="check" className="h-3 w-3" />
                          </span>
                        ) : (
                          <Icon
                            name="test"
                            className={`mt-0.5 h-4 w-4 ${test === i + 1 ? 'text-emerald-600' : 'text-slate-400'}`}
                          />
                        )}
                        <span className={`flex-1 ${test === i + 1 ? 'font-bold' : ''}`}>
                          Section test{passed?.has(i + 1) && ' (passed)'}
                        </span>
                        <span className="text-slate-500">{plural(section.questions, 'question')}</span>
                      </button>
                    </li>
                  )}
                </ol>
              </div>
            ))}
          </div>
        </nav>
      </aside>
    </div>
  )
}

/** Asks the server for a lesson's video, or for a section's test when `test` isn't 0. */
function askForAnswer(slug: string, lesson: number, test: number, fresh = false): Promise<Answer> {
  const asked = test
    ? askServer<Answer>('/api/test', { slug, section: test }, fresh)
    : askServer<Answer>('/api/lesson', { slug, lesson }, fresh)
  return asked.catch((): Answer => ({ reason: 'offline' }))
}

/** "1 of 2 lessons watched • 0 of 1 test passed", with a bar for both together. */
function DoneCount({
  watched,
  lessons,
  passed,
  tests,
}: {
  watched: number
  lessons: number
  passed: number
  tests: number
}) {
  if (lessons + tests === 0) return null
  const share = Math.min(100, Math.round(((watched + passed) / (lessons + tests)) * 100))
  return (
    <div className="mt-2">
      <p className="text-sm text-slate-600">
        {[
          lessons > 0 && `${watched} of ${plural(lessons, 'lesson')} watched`,
          tests > 0 && `${passed} of ${plural(tests, 'test')} passed`,
        ]
          .filter(Boolean)
          .join(' • ')}
      </p>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full rounded-full bg-emerald-500 transition-[width]" style={{ width: `${share}%` }} />
      </div>
    </div>
  )
}

/** The round box beside a lesson: a green tick once it's watched. Clicking it changes it. */
function Tick({ checked, label, onChange }: { checked: boolean; label: string; onChange: (value: boolean) => void }) {
  return (
    <label className="flex shrink-0 cursor-pointer py-3 pl-4 pr-1" title={checked ? 'Watched' : 'Mark as watched'}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        aria-label={label}
        className="peer sr-only"
      />
      <span className="mt-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-slate-300 bg-white text-transparent transition-colors peer-checked:border-emerald-600 peer-checked:bg-emerald-600 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-emerald-600 hover:border-emerald-500">
        <Icon name="check" className="h-3 w-3" />
      </span>
    </label>
  )
}

/**
 * Asks Bunny's player to say how far the video has played. It speaks the player.js
 * protocol through postMessage: https://bunny.net/docs/playback-control-api
 */
function followPlayer(video: Window) {
  for (const value of ['timeupdate', 'ended']) {
    const message = { context: 'player.js', version: '0.0.11', method: 'addEventListener', value, listener: value }
    video.postMessage(JSON.stringify(message), '*')
  }
}

/** A message from Bunny's player, or null for anything else. */
function playerMessage(data: unknown): { event?: string; value?: { seconds?: number; duration?: number } } | null {
  try {
    const message = typeof data === 'string' ? JSON.parse(data) : data
    return message?.context === 'player.js' ? message : null
  } catch {
    return null
  }
}

/** What shows instead of a video or a test: loading, or what to do to open it. */
function Notice({
  answer,
  course,
  isTest,
  email,
  onRetry,
  onCheck,
  onAnswer,
}: {
  answer: Answer | null
  course: Course
  isTest: boolean
  email?: string
  onRetry: () => void
  /** Asks again whether the email is confirmed. */
  onCheck: () => Promise<Answer>
  /** Shows a newer answer, such as the one after "I've confirmed it". */
  onAnswer: (answer: Answer) => void
}) {
  const [checking, setChecking] = useState(false)
  const [notYet, setNotYet] = useState(false)

  const thing = isTest ? 'test' : 'video'
  if (!answer) return <p className="animate-pulse text-slate-300">Loading the {thing}…</p>
  if (!('reason' in answer)) return null

  async function checkAgain() {
    setChecking(true)
    setNotYet(false)
    // Asks Firebase again, because the login only learns about the confirmation then.
    const value = await onCheck()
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
          <h2 className={heading}>{isTest ? 'Log in to take this test' : 'Log in to watch this lesson'}</h2>
          <p className={text}>
            {course.price === 0
              ? `This course is free. Join or log in to start ${isTest ? 'the test' : 'watching'}.`
              : `Log in to ${isTest ? 'take it' : 'keep watching'}, or join to see how to get this course.`}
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
          <h2 className={heading}>Confirm your email to {isTest ? 'take this test' : 'watch'}</h2>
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
      const link = email && whatsappLink(buyMessage(course.title, formatPrice(currentPrice(course)), email))
      return (
        <>
          <h2 className={heading}>This {isTest ? 'test' : 'lesson'} is part of the full course</h2>
          <p className={text}>
            Get every lesson{course.sections.some((section) => section.questions > 0) && ' and test'} for {priceText(course)}. Message us on WhatsApp to pay by bank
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
          <h2 className={heading}>This {thing} isn’t ready yet</h2>
          <p className={text}>We’re still adding it. Please check back soon.</p>
        </>
      )
    default:
      return (
        <>
          <h2 className={heading}>The {thing} couldn’t be loaded</h2>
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
