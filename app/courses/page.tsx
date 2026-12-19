import type { Metadata } from 'next'
import Link from 'next/link'
import CourseCard from '@/app/components/course-card'
import Footer from '@/app/components/footer'
import Header from '@/app/components/header'
import Icon from '@/app/components/icons'
import Menu from '@/app/components/menu'
import { LEVELS, plural } from '@/lib/courses'
import { courseListData, JsonLd, pageMetadata } from '@/lib/seo'
import { getPublishedCourses, readStore } from '@/lib/store'

// Searches and filters (/courses?q=python) all point search engines to /courses itself.
export const metadata: Metadata = pageMetadata({
  title: 'Online Courses',
  description:
    'Browse Learn4Skill Academy’s online video courses. Filter by category, level and price, and start with free courses and free preview lessons.',
  path: '/courses',
})

const PRICES = [
  { id: 'free', name: 'Free' },
  { id: 'paid', name: 'Paid' },
]

/** Every course, narrowed by the search box in the header and the filters here. */
export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams
  const [published, { categories }] = await Promise.all([getPublishedCourses(), readStore()])

  const query = typeof params.q === 'string' ? params.q.trim() : ''
  // An option that doesn't exist (an old link, say) counts as no filter.
  const filters = [
    { key: 'category', label: 'Category', options: categories },
    { key: 'level', label: 'Level', options: LEVELS.map((name) => ({ id: name, name })) },
    { key: 'price', label: 'Price', options: PRICES },
  ].map((filter) => ({
    ...filter,
    selected: filter.options.find(({ id }) => id === params[filter.key]),
  }))
  const [category, level, price] = filters.map(({ selected }) => selected?.id)

  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const courses = published.filter((course) => {
    if (category && course.categoryId !== category) return false
    if (level && course.level !== level) return false
    if (price && (course.price === 0) !== (price === 'free')) return false
    const text = [
      course.title,
      course.description,
      course.instructor,
      categories.find(({ id }) => id === course.categoryId)?.name,
      ...course.outcomes,
    ]
      .join(' ')
      .toLowerCase()
    return words.every((word) => text.includes(word))
  })

  /** This page's address with one filter changed, or removed when `value` is empty. */
  const address = (key: string, value: string) => {
    const next = new URLSearchParams()
    if (query) next.set('q', query)
    for (const { key: name, selected } of filters) {
      const kept = name === key ? value : selected?.id
      if (kept) next.set(name, kept)
    }
    const search = next.toString()
    return search ? `/courses?${search}` : '/courses'
  }

  const filtered = filters.some(({ selected }) => selected)
  const optionClass =
    'flex items-center justify-between gap-4 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-emerald-50 hover:text-emerald-700'

  return (
    <div className="flex min-h-screen flex-col bg-emerald-50/90 text-slate-800 font-sans selection:bg-emerald-500 selection:text-white">
      {/* Every published course, whatever the filters show */}
      <JsonLd data={courseListData(published)} />
      <Header query={query} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {query ? <>Results for “{query}”</> : (filters[0].selected?.name ?? 'Our Courses')}
        </h1>

        <div className="mb-6 mt-5 flex flex-wrap items-center gap-2.5">
          {filters.map(({ key, label, options, selected }) => (
            <Menu
              key={key}
              button={
                <>
                  {selected ? `${label}: ${selected.name}` : label}
                  <Icon name="chevron" className="h-4 w-4" />
                </>
              }
              buttonClass={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                selected
                  ? 'border-emerald-600 bg-emerald-100 text-emerald-800'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-emerald-600'
              }`}
              panelClass="left-0 top-full mt-2 w-56 rounded-xl p-2"
            >
              {[{ id: '', name: `Any ${label.toLowerCase()}` }, ...options].map(({ id, name }) => {
                const current = id === (selected?.id ?? '')
                return (
                  <Link
                    key={id}
                    href={address(key, id)}
                    aria-current={current ? 'true' : undefined}
                    className={`${optionClass} ${current ? 'font-bold text-emerald-700' : 'text-slate-700'}`}
                  >
                    {name}
                    {current && <Icon name="check" className="h-4 w-4" />}
                  </Link>
                )
              })}
            </Menu>
          ))}
          {filtered && (
            <Link
              href={query ? `/courses?${new URLSearchParams({ q: query })}` : '/courses'}
              className="px-2 py-2 text-sm font-bold text-emerald-600 hover:text-emerald-700"
            >
              Clear filters
            </Link>
          )}
          <p className="ml-auto text-sm font-semibold text-slate-600">
            {plural(courses.length, 'result')}
          </p>
        </div>

        {courses.length > 0 ? (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <li key={course.id} className="flex">
                <CourseCard course={course} detailed />
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-xl border border-emerald-100 bg-white px-6 py-14 text-center">
            <p className="text-lg font-bold text-slate-900">
              {published.length === 0 ? 'New courses are coming soon.' : 'No courses found'}
            </p>
            {published.length > 0 && (
              <>
                <p className="mt-2 text-slate-600">Try another word or fewer filters.</p>
                <Link
                  href="/courses"
                  className="mt-5 inline-flex rounded-lg bg-emerald-500 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-600"
                >
                  See all courses
                </Link>
              </>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
