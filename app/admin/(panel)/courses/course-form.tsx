'use client'

import Image from 'next/image'
import Link from 'next/link'
import { startTransition, useActionState, useEffect, useRef, useState } from 'react'
import type { Video } from '@/lib/bunny'
import { LEVELS, type Category, type Course } from '@/lib/courses'
import { shrinkImage } from '@/lib/shrink-image'
import { saveCourse } from '../../actions'
import { Field, inputClass, primaryButton, secondaryButton } from '../../ui'
import SectionsEditor from './sections-editor'

function ImageField({
  id,
  label,
  hint,
  error,
  current,
  shape,
  maxSide,
}: {
  id: string
  label: string
  hint: string
  error?: string
  current?: string
  shape: string
  /** Larger pictures are made this many pixels wide or tall before they are sent. */
  maxSide: number
}) {
  const [preview, setPreview] = useState('')
  const [unusable, setUnusable] = useState(false)
  const source = preview || current
  const shownError = unusable ? 'This picture can’t be used. Choose another JPG, PNG or WebP.' : error

  async function choose(input: HTMLInputElement) {
    const file = input.files?.[0]
    if (preview) URL.revokeObjectURL(preview)
    setPreview('')
    setUnusable(false)
    if (!file) return input.setCustomValidity('')

    // The browser won't send the form until this is cleared.
    input.setCustomValidity('This picture is still being prepared. Try again in a moment.')
    let small: File | undefined
    try {
      small = await shrinkImage(file, maxSide)
    } catch {
      // Handled below.
    }
    if (input.files?.[0] !== file) return // Another picture was chosen meanwhile.

    const files = new DataTransfer()
    if (small) files.items.add(small)
    input.files = files.files
    input.setCustomValidity('')
    setUnusable(!small)
    if (small) setPreview(URL.createObjectURL(small))
  }

  return (
    <Field id={id} label={label} hint={hint} error={shownError}>
      <div className="flex items-center gap-4">
        <div className={`relative shrink-0 overflow-hidden bg-slate-100 ${shape}`}>
          {source && (
            <Image src={source} alt="" fill sizes="128px" unoptimized={Boolean(preview)} className="object-cover" />
          )}
        </div>
        <input
          id={id}
          name={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-describedby={`${id}-note`}
          aria-invalid={shownError ? true : undefined}
          onChange={(event) => choose(event.currentTarget)}
          className="w-full min-w-0 text-sm text-slate-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
        />
      </div>
    </Field>
  )
}

export default function CourseForm({
  categories,
  course,
  videos,
  videoProblem,
}: {
  categories: Category[]
  course?: Course
  /** The Bunny library's videos. null when the API key is missing or Bunny failed. */
  videos: Video[] | null
  /** Why the videos couldn't be loaded, when Bunny failed. */
  videoProblem?: string
}) {
  const [state, action, pending] = useActionState(saveCourse, undefined)
  const formRef = useRef<HTMLFormElement>(null)
  const errors = state?.errors ?? {}
  const published = course?.status === 'published'

  useEffect(() => {
    if (state) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [state])

  return (
    <form
      ref={formRef}
      action={action}
      onSubmit={(event) => {
        // React empties a form after its action runs. Sending it by hand keeps
        // everything that was typed when the server reports a mistake.
        event.preventDefault()
        const { submitter } = event.nativeEvent as SubmitEvent
        const data = new FormData(event.currentTarget, submitter)
        startTransition(() => action(data))
      }}
      className="max-w-3xl space-y-6"
    >
      <input type="hidden" name="id" value={course?.id ?? ''} />

      <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Details</h2>
        <Field id="title" label="Title" error={errors.title}>
          <input
            id="title"
            name="title"
            defaultValue={course?.title}
            maxLength={120}
            required
            aria-invalid={errors.title ? true : undefined}
            aria-describedby="title-note"
            className={inputClass}
          />
        </Field>
        <Field
          id="description"
          label="Description"
          hint="Shown under the title on the course page."
          error={errors.description}
        >
          <textarea
            id="description"
            name="description"
            rows={3}
            defaultValue={course?.description}
            maxLength={600}
            aria-invalid={errors.description ? true : undefined}
            aria-describedby="description-note"
            className={inputClass}
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="categoryId" label="Category" error={errors.categoryId}>
            <select
              id="categoryId"
              name="categoryId"
              defaultValue={course?.categoryId ?? ''}
              aria-invalid={errors.categoryId ? true : undefined}
              aria-describedby="categoryId-note"
              className={inputClass}
            >
              <option value="">Choose a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>
          <Field id="level" label="Level">
            <select id="level" name="level" defaultValue={course?.level} className={inputClass}>
              {LEVELS.map((level) => (
                <option key={level}>{level}</option>
              ))}
            </select>
          </Field>
          <Field id="language" label="Language">
            <input
              id="language"
              name="language"
              defaultValue={course?.language ?? 'English'}
              maxLength={50}
              className={inputClass}
            />
          </Field>
          <Field id="price" label="Price (USD)" hint="Use 0 for a free course." error={errors.price}>
            <input
              id="price"
              name="price"
              type="number"
              min={0}
              max={100000}
              step="0.01"
              defaultValue={course?.price ?? 0}
              aria-invalid={errors.price ? true : undefined}
              aria-describedby="price-note"
              className={inputClass}
            />
          </Field>
        </div>
        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-4 hover:bg-slate-50">
          <input
            type="checkbox"
            name="comingSoon"
            defaultChecked={course?.comingSoon}
            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-emerald-700"
          />
          <span>
            <span className="block text-sm font-semibold text-slate-800">Coming soon</span>
            <span className="mt-0.5 block text-sm text-slate-500">
              For a course you’re still recording. It shows on the site with a “Coming soon” label,
              and students can’t enrol yet.
            </span>
          </span>
        </label>
        <ImageField
          id="image"
          label="Course image"
          hint="JPG, PNG or WebP. Large pictures are made smaller for you."
          error={errors.image}
          current={course?.image}
          shape="h-24 w-32 rounded-lg"
          maxSide={1600}
        />
      </section>

      <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Instructor</h2>
        <Field id="instructor" label="Name" error={errors.instructor}>
          <input
            id="instructor"
            name="instructor"
            defaultValue={course?.instructor}
            maxLength={80}
            aria-invalid={errors.instructor ? true : undefined}
            aria-describedby="instructor-note"
            className={inputClass}
          />
        </Field>
        <ImageField
          id="avatar"
          label="Photo"
          hint="Optional. Without one, the site shows the instructor's initials."
          error={errors.avatar}
          current={course?.avatar}
          shape="h-16 w-16 rounded-full"
          maxSide={400}
        />
      </section>

      <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">What students get</h2>
        <Field id="outcomes" label="What they will learn" hint="Write one point per line, up to 20.">
          <textarea
            id="outcomes"
            name="outcomes"
            rows={5}
            defaultValue={course?.outcomes.join('\n')}
            maxLength={5000}
            aria-describedby="outcomes-note"
            className={inputClass}
          />
        </Field>
        {videos ? (
          <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
            Choose each lecture’s video from your Bunny library. Anyone can watch a lecture marked
            “Free preview”, even without an account.
          </p>
        ) : (
          <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {videoProblem ?? (
              <>
                Your Bunny videos aren’t connected yet. In the project folder, run{' '}
                <code className="font-semibold">npm run bunny:setup</code>, then restart the site.
              </>
            )}{' '}
            Until then, you can paste each video’s ID from Bunny.
          </p>
        )}
        <SectionsEditor initial={course?.sections ?? []} error={errors.sections} videos={videos} />
      </section>

      {state?.message && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.message}
        </p>
      )}

      {/* Pressing Enter in a field uses the first button, so it never changes
          whether the course is public. */}
      <div className="flex flex-wrap items-center gap-3">
        {published ? (
          <>
            <button name="status" value="published" disabled={pending} className={primaryButton}>
              Save changes
            </button>
            <button name="status" value="draft" disabled={pending} className={secondaryButton}>
              Hide from site
            </button>
          </>
        ) : (
          <>
            <button name="status" value="draft" disabled={pending} className={secondaryButton}>
              Save draft
            </button>
            <button name="status" value="published" disabled={pending} className={primaryButton}>
              Publish
            </button>
          </>
        )}
        <Link href="/admin" className="px-2 text-sm font-semibold text-slate-600 hover:underline">
          Cancel
        </Link>
        {pending && <span className="text-sm text-slate-600">Saving…</span>}
      </div>
    </form>
  )
}
