'use client'

import { useActionState, useState } from 'react'
import type { FormState } from '@/lib/courses'

/** Asks for a second click before deleting. */
export default function DeleteButton({
  action,
  id,
  name,
}: {
  action: (previous: FormState, formData: FormData) => Promise<FormState>
  id: string
  name: string
}) {
  const [asking, setAsking] = useState(false)
  const [state, formAction, pending] = useActionState(async (previous: FormState, data: FormData) => {
    const result = await action(previous, data)
    setAsking(false)
    return result
  }, undefined)

  if (!asking) {
    return (
      <span className="inline-flex flex-wrap items-center justify-end gap-x-3">
        {state?.message && (
          <span role="alert" className="text-sm text-red-700">
            {state.message}
          </span>
        )}
        <button
          type="button"
          onClick={() => setAsking(true)}
          aria-label={`Delete ${name}`}
          className="cursor-pointer text-sm font-semibold text-red-700 hover:underline"
        >
          Delete
        </button>
      </span>
    )
  }

  return (
    <form action={formAction} className="inline-flex items-center gap-3">
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        autoFocus
        disabled={pending}
        className="cursor-pointer rounded-lg bg-red-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60"
      >
        {pending ? 'Deleting…' : 'Delete forever'}
      </button>
      <button
        type="button"
        onClick={() => setAsking(false)}
        className="cursor-pointer text-sm font-semibold text-slate-600 hover:underline"
      >
        Cancel
      </button>
    </form>
  )
}
