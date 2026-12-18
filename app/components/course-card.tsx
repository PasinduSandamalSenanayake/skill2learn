import Image from 'next/image'
import Link from 'next/link'
import { type Course, formatLength, formatPrice, lectureTotals, plural } from '@/lib/courses'
import { Star } from './icons'

const chip = 'rounded border border-slate-300 px-1.5 py-0.5 text-xs text-slate-600'

/** `detailed` adds the description and course length, for the search results. */
export default function CourseCard({
  course,
  detailed = false,
}: {
  course: Course
  detailed?: boolean
}) {
  const { count, seconds } = lectureTotals(course.sections)

  return (
    <article className="group relative flex w-full flex-col rounded-xl border border-emerald-100 bg-white p-3 transition-colors hover:border-emerald-400">
      <div className="relative mb-3 aspect-[4/3] w-full overflow-hidden rounded-lg bg-slate-100">
        <Image
          src={course.image}
          alt=""
          fill
          sizes="(max-width: 640px) 90vw, (max-width: 1024px) 50vw, 400px"
          className="object-cover"
        />
        {course.comingSoon && (
          <span className="absolute left-2 top-2 rounded-full bg-blue-600 px-2.5 py-1 text-xs font-bold text-white shadow">
            Coming soon
          </span>
        )}
      </div>

      <h3 className="line-clamp-2 font-bold leading-snug text-slate-900 transition-colors group-hover:text-emerald-600">
        {/* The ::after covers the card, so all of it can be clicked. */}
        <Link
          href={`/courses/${course.slug}`}
          className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-emerald-600"
        >
          {course.title}
        </Link>
      </h3>
      {detailed && (
        <p className="mt-1 line-clamp-2 text-sm text-slate-600">{course.description}</p>
      )}
      <p className="mt-1 truncate text-xs text-slate-500">{course.instructor}</p>

      <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
        <span className="rounded bg-emerald-100 px-1.5 py-1 text-xs font-bold leading-none text-emerald-800">
          {course.level}
        </span>
        {course.rating === null ? (
          <span className={chip}>No reviews yet</span>
        ) : (
          <>
            <span className={`flex items-center gap-1 font-medium ${chip}`}>
              <Star className="h-3.5 w-3.5" />
              <span className="sr-only">Rated</span>
              {course.rating}
            </span>
            <span className={chip}>{plural(course.reviews, 'review')}</span>
          </>
        )}
        {detailed && count > 0 && <span className={chip}>{plural(count, 'lecture')}</span>}
        {detailed && seconds > 0 && <span className={chip}>{formatLength(seconds)}</span>}
      </div>

      <p className="mt-3 text-lg font-bold text-emerald-600">{formatPrice(course.price)}</p>
    </article>
  )
}
