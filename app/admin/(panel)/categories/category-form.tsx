'use client'

import { useActionState, useState } from 'react'
import type { Category, FormState } from '@/lib/courses'
import { saveCategory } from '../../actions'
import { inputClass, primaryButton, secondaryButton } from '../../ui'

/** Adds a category, or renames the one it is given. */
export default function CategoryForm({ category }: { category?: Category }) {
  const [name, setName] = useState(category?.name ?? '')
  const [state, action, pending] = useActionState(async (previous: FormState, data: FormData) => {
    const result = await saveCategory(previous, data)
    if (!result && !category) setName('')
    return result
  }, undefined)
  const unchanged = category !== undefined && name.trim() === category.name

  return (
    <form action={action}>
      <div className="flex gap-3">
        {category && <input type="hidden" name="id" value={category.id} />}
        <input
          name="name"
          aria-label={category ? `Name of ${category.name}` : 'Category name'}
          aria-invalid={state?.message ? true : undefined}
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={60}
          required
          className={inputClass}
        />
        {!unchanged && (
          <button
            type="submit"
            disabled={pending}
            className={`${category ? secondaryButton : primaryButton} shrink-0`}
          >
            {category ? 'Rename' : 'Add category'}
          </button>
        )}
      </div>
      {state?.message && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {state.message}
        </p>
      )}
    </form>
  )
}
