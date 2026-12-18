import Image from 'next/image'
import Link from 'next/link'
import { requireAdmin } from '@/lib/admin-auth'
import { formatPrice } from '@/lib/courses'
import { readStore } from '@/lib/store'
import { deleteCourse } from '../actions'
import { primaryButton } from '../ui'
import DeleteButton from './delete-button'

const NOTICES: Record<string, string> = {
  published: 'Course saved. It is live on the site.',
  'coming-soon': 'Course saved. It shows on the site as “Coming soon”.',
  draft: 'Course saved as a draft. Only you can see it.',
  deleted: 'Course deleted.',
}

export default async function AdminCoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string | string[] }>
}) {
  await requireAdmin()
  const [{ notice }, { courses, categories }] = await Promise.all([searchParams, readStore()])
  const message = typeof notice === 'string' ? NOTICES[notice] : undefined

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-slate-900">Courses</h1>
        <Link href="/admin/courses/new" className={primaryButton}>
          Add course
        </Link>
      </div>

      {message && (
        <p role="status" className="mb-6 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {message}
        </p>
      )}

      {courses.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 px-6 py-12 text-center text-slate-600">
          There are no courses yet. Choose “Add course” to create the first one.
        </p>
      ) : (
        <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {courses.map((course) => {
            const category = categories.find((item) => item.id === course.categoryId)?.name
            return (
              <li key={course.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 p-4">
                <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                  {course.image && (
                    <Image src={course.image} alt="" fill sizes="96px" className="object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1 basis-60">
                  <Link
                    href={`/admin/courses/${course.id}`}
                    className="font-semibold text-slate-900 hover:text-emerald-700"
                  >
                    {course.title}
                  </Link>
                  <p className="mt-1 text-sm text-slate-600">
                    {[category, course.instructor, formatPrice(course.price)]
                      .filter(Boolean)
                      .join(' • ')}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    course.status === 'draft'
                      ? 'bg-amber-100 text-amber-900'
                      : course.comingSoon
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {course.status === 'draft' ? 'Draft' : course.comingSoon ? 'Coming soon' : 'Published'}
                </span>
                <div className="flex items-center gap-5 text-sm font-semibold">
                  {course.status === 'published' && (
                    <Link href={`/courses/${course.slug}`} className="text-slate-600 hover:underline">
                      View
                    </Link>
                  )}
                  <Link
                    href={`/admin/courses/${course.id}`}
                    aria-label={`Edit ${course.title}`}
                    className="text-emerald-700 hover:underline"
                  >
                    Edit
                  </Link>
                  <DeleteButton action={deleteCourse} id={course.id} name={course.title} />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
