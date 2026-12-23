'use client'

import { useEffect, useRef, useState } from 'react'
import Icon from '@/app/components/icons'
import type { MarkedTest, OpenTest } from '@/lib/access'
import { neededToPass, PASS_PERCENT, plural } from '@/lib/courses'
import { askServer } from '@/lib/student'

type Marks = Exclude<MarkedTest, { reason: unknown }>
/** Why a test can't be shown any more, for example after logging out in another tab. */
type Stopped = Exclude<Extract<MarkedTest, { reason: unknown }>['reason'], 'changed'>

const button =
  'cursor-pointer rounded-lg bg-emerald-500 px-5 py-3 font-bold text-white transition-colors hover:bg-emerald-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-default disabled:opacity-60'

const score = ({ correct, total }: { correct: number; total: number }) =>
  `${correct} of ${total} correct (${Math.floor((correct / total) * 100)}%)`

/** A section's multiple choice test. The server marks it, so the page never holds the answers. */
export default function SectionTest({
  slug,
  section,
  test,
  onPassed,
  onStopped,
  onReload,
}: {
  slug: string
  /** Sections count from 1. */
  section: number
  test: OpenTest
  onPassed: () => void
  onStopped: (reason: Stopped) => void
  /** Loads the questions again. */
  onReload: () => void
}) {
  const { questions } = test
  const [chosen, setChosen] = useState<Record<number, number>>({})
  const [marks, setMarks] = useState<Marks | null>(null)
  const [best, setBest] = useState(test.passed)
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState<'offline' | 'changed' | null>(null)
  const result = useRef<HTMLDivElement>(null)
  const needed = neededToPass(questions.length)

  useEffect(() => {
    // The result is above the questions, and the button is below them.
    if (marks) result.current?.focus()
  }, [marks])

  async function send() {
    setSending(true)
    setProblem(null)
    const answers = questions.map((_, index) => chosen[index])
    const answer = await askServer<MarkedTest | { reason: 'offline' }>('/api/test', { slug, section, answers }).catch(
      () => ({ reason: 'offline' as const })
    )
    setSending(false)
    if (!('reason' in answer)) {
      setMarks(answer)
      if (answer.passed) {
        if (!best || answer.correct / answer.total > best.correct / best.total) setBest(answer)
        onPassed()
      }
    } else if (answer.reason === 'offline' || answer.reason === 'changed') setProblem(answer.reason)
    else onStopped(answer.reason)
  }

  function startAgain() {
    setMarks(null)
    setChosen({})
    result.current?.scrollIntoView({ block: 'start' })
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <div ref={result} tabIndex={-1} role="status" className="scroll-mt-4 outline-none">
        {marks ? (
          <div className={`rounded-lg p-4 ${marks.passed ? 'bg-emerald-100 text-emerald-950' : 'bg-amber-100 text-amber-950'}`}>
            <p className="text-lg font-bold">{marks.passed ? 'You passed!' : 'Not passed yet'}</p>
            <p className="mt-1">
              {score(marks)}.{' '}
              {!marks.passed && `You need ${needed} correct (${PASS_PERCENT}%). Watch the lessons again, then have another try.`}
            </p>
          </div>
        ) : best ? (
          <div className="rounded-lg bg-emerald-100 p-4 text-emerald-950">
            <p className="text-lg font-bold">You have passed this test</p>
            <p className="mt-1">Your best result: {score(best)}. You can take it again to practise.</p>
          </div>
        ) : (
          <p className="text-slate-600">
            {plural(questions.length, 'question')}. You need {needed} correct ({PASS_PERCENT}%) to pass, and you can try
            as many times as you like.
          </p>
        )}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          send()
        }}
        className="mt-6 space-y-7"
      >
        {questions.map(({ question, answers }, index) => {
          const right = marks?.right[index]
          return (
            <fieldset key={index} disabled={sending || marks !== null} className="min-w-0">
              <legend className="mb-3 flex w-full gap-2 font-bold text-slate-900">
                <span>{index + 1}.</span>
                {/* Keeps line breaks and spaces, for questions with code in them. */}
                <span className="min-w-0 flex-1 whitespace-pre-wrap [overflow-wrap:anywhere]">{question}</span>
                {marks && (
                  <span className={`shrink-0 text-sm ${right ? 'text-emerald-700' : 'text-red-700'}`}>
                    {right ? 'Correct' : 'Wrong'}
                  </span>
                )}
              </legend>
              <div className="space-y-2">
                {answers.map((answer, position) => {
                  const picked = chosen[index] === position
                  // After passing, a wrong answer also shows which one was right.
                  const green = marks !== null && (marks.answers ? marks.answers[index] === position : picked && right)
                  const look = green
                    ? 'border-emerald-600 bg-emerald-50'
                    : marks && picked
                      ? 'border-red-400 bg-red-50'
                      : picked
                        ? 'border-emerald-600 bg-emerald-50'
                        : `border-slate-200 ${marks ? '' : 'hover:bg-slate-50'}`
                  return (
                    <label
                      key={position}
                      className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-slate-800 ${look} ${marks ? '' : 'cursor-pointer'}`}
                    >
                      <input
                        type="radio"
                        name={`question-${index}`}
                        required
                        checked={picked}
                        onChange={() => setChosen({ ...chosen, [index]: position })}
                        className="mt-1 h-4 w-4 shrink-0 accent-emerald-700"
                      />
                      <span className="min-w-0 flex-1 whitespace-pre-wrap [overflow-wrap:anywhere]">{answer}</span>
                      {green && !picked && (
                        <span className="shrink-0 text-sm font-bold text-emerald-700">Correct answer</span>
                      )}
                      {green && picked && <Icon name="check" className="mt-0.5 h-5 w-5 text-emerald-700" />}
                    </label>
                  )
                })}
              </div>
            </fieldset>
          )
        })}

        {problem && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
            {problem === 'offline'
              ? 'Your answers couldn’t be sent. Check your internet connection, then try again.'
              : 'This test was changed while you were answering.'}{' '}
            {problem === 'changed' && (
              <button type="button" onClick={onReload} className="cursor-pointer font-bold underline underline-offset-4">
                Load the new questions
              </button>
            )}
          </p>
        )}
        {/* The keys keep these apart, so a click on the first can't also submit the form. */}
        {marks ? (
          <button key="again" type="button" onClick={startAgain} className={button}>
            {marks.passed ? 'Take it again' : 'Try again'}
          </button>
        ) : (
          <button key="send" type="submit" disabled={sending} className={button}>
            {sending ? 'Checking…' : 'Check my answers'}
          </button>
        )}
      </form>
    </div>
  )
}
