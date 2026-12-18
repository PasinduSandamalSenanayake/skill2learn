'use client'

import { startTransition, useActionState, useEffect, useRef } from 'react'
import { formatPrice } from '@/lib/courses'
import { grantAccess } from '../../actions'
import { Field, inputClass, primaryButton } from '../../ui'

export default function AccessForm({ courses }: { courses: { id: string; title: string; price: number }[] }) {
  const [state, action, pending] = useActionState(grantAccess, undefined)
  const formRef = useRef<HTMLFormElement>(null)
  const errors = state?.errors ?? {}

  useEffect(() => {
    // Ready for the next student, with the same course still chosen.
    if (state?.done) formRef.current?.querySelector<HTMLInputElement>('#email')?.select()
  }, [state])

  return (
    <form
      ref={formRef}
      action={action}
      onSubmit={(event) => {
        // React empties a form after its action runs. Sending it by hand keeps what was typed.
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        startTransition(() => action(data))
      }}
      className="space-y-5"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="email" label="Student’s email" error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="off"
            maxLength={200}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby="email-note"
            className={inputClass}
          />
        </Field>
        <Field id="courseId" label="Course" error={errors.courseId}>
          <select
            id="courseId"
            name="courseId"
            required
            defaultValue=""
            aria-invalid={errors.courseId ? true : undefined}
            aria-describedby="courseId-note"
            className={inputClass}
          >
            <option value="" disabled>
              Choose a course
            </option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.title} ({formatPrice(course.price)})
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div role="status">
        {state?.message && (
          <p
            className={`rounded-lg px-4 py-3 text-sm ${
              state.done ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-800'
            }`}
          >
            {state.message}
          </p>
        )}
      </div>

      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? 'Saving…' : 'Give access'}
      </button>
    </form>
  )
}
