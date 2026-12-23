'use client'

import { useId, useState } from 'react'
import { ANSWER_COUNT, neededToPass, PASS_PERCENT, plural, type Question } from '@/lib/courses'
import { inputClass } from '../../ui'
import { moveUp, replaceAt, RowButtons } from './rows'

/** `correct` is -1 until the admin selects the right answer. */
export type QuestionRow = Question & { key: string }

const linkButton = 'cursor-pointer py-1 text-sm font-semibold text-emerald-700 hover:underline'

/** A section's multiple choice test. A section without questions has no test. */
export default function QuestionsEditor({
  sectionName,
  questions,
  onChange,
  newKey,
}: {
  sectionName: string
  questions: QuestionRow[]
  onChange: (questions: QuestionRow[]) => void
  newKey: () => string
}) {
  const id = useId()
  // Saved questions start closed, so a course with many of them is still easy to scroll.
  const [open, setOpen] = useState(false)

  function add() {
    setOpen(true)
    onChange([...questions, { key: newKey(), question: '', answers: Array(ANSWER_COUNT).fill(''), correct: -1 }])
  }

  if (questions.length === 0) {
    return (
      <div className="mt-3 border-t border-slate-200 pt-3">
        <button type="button" onClick={add} className={linkButton}>
          Add a test (MCQ) to this section
        </button>
      </div>
    )
  }

  return (
    <div className="mt-3 border-t border-slate-200 pt-3">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="text-sm text-slate-600">
          <span className="font-semibold text-slate-900">Section test: {plural(questions.length, 'question')}</span>
          {' • '}
          {neededToPass(questions.length)} must be right to pass ({PASS_PERCENT}%)
        </p>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          aria-label={`${open ? 'Hide' : 'Edit'} the questions of ${sectionName}`}
          onClick={() => setOpen(!open)}
          className={linkButton}
        >
          {open ? 'Hide questions' : 'Edit questions'}
        </button>
      </div>

      <div id={id} hidden={!open} className="mt-2 space-y-3 border-l-2 border-emerald-200 pl-4">
        <p className="text-sm text-slate-500">Select the circle beside the correct answer.</p>
        {questions.map((item, index) => {
          const name = `question ${index + 1} in ${sectionName}`
          const change = (next: Partial<QuestionRow>) => onChange(replaceAt(questions, index, { ...item, ...next }))

          return (
            <div
              key={item.key}
              role="group"
              aria-label={name}
              className="space-y-2.5 rounded-lg border border-slate-200 bg-white p-3"
            >
              <div className="flex items-start gap-2">
                <span className="w-6 shrink-0 pt-2 text-sm font-semibold text-slate-600">{index + 1}.</span>
                <textarea
                  aria-label={`Text of ${name}`}
                  placeholder="Question"
                  rows={2}
                  value={item.question}
                  maxLength={1000}
                  onChange={(event) => change({ question: event.target.value })}
                  className={inputClass}
                />
                <RowButtons
                  name={name}
                  index={index}
                  count={questions.length}
                  onMove={(position) => onChange(moveUp(questions, position))}
                  onRemove={() => onChange(questions.filter((other) => other !== item))}
                />
              </div>
              <div className="grid gap-2 pl-8 sm:grid-cols-2">
                {item.answers.map((answer, position) => {
                  const right = item.correct === position
                  return (
                    <div
                      key={position}
                      className={`flex items-center gap-2 rounded-lg p-1 pl-2 ${right ? 'bg-emerald-100' : ''}`}
                    >
                      <input
                        type="radio"
                        name={`${id}-${item.key}`}
                        checked={right}
                        onChange={() => change({ correct: position })}
                        aria-label={`Answer ${position + 1} is the correct answer to ${name}`}
                        title="Correct answer"
                        className="h-4 w-4 shrink-0 cursor-pointer accent-emerald-700"
                      />
                      <input
                        aria-label={`Answer ${position + 1} to ${name}`}
                        placeholder={`Answer ${position + 1}`}
                        value={answer}
                        maxLength={500}
                        onChange={(event) => change({ answers: replaceAt(item.answers, position, event.target.value) })}
                        className={inputClass}
                      />
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
        <button type="button" onClick={add} className={linkButton}>
          Add question
        </button>
      </div>
    </div>
  )
}
